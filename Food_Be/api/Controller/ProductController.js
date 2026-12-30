// ============================================================================
// ProductController.js — NGHIỆP VỤ PHÍA KHÁCH HÀNG
// ----------------------------------------------------------------------------
// Gom 3 nhóm chức năng:
//   A. TÀI KHOẢN : Login, register, getProfile, updateProfile, updatepassword
//   B. ĐỌC DỮ LIỆU CÔNG KHAI : getProduct, getDetailProduct, getTintuc, getType
//   C. ĐƠN HÀNG  : postOrder (đặt), getOrder (xem), updateOrderbyId (đổi trạng thái)
//
// QUY ƯỚC CHUNG TRONG FILE:
//   - Dùng db.query/db.execute kiểu callback -> code lồng nhau nhiều tầng.
//   - Mã HTTP: 200 OK · 201 Created · 400 sai dữ liệu · 401 chưa đăng nhập
//              404 không tìm thấy · 500 lỗi server/SQL
//   - Mọi tham số đưa vào SQL đều qua dấu ? -> chống SQL Injection.
// ============================================================================

const util = require("util");
const db = require("../Database");
const { request } = require("http");
const { response } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { SIZE_PRICES, TOPPING_PRICES } = require("../menuOptions");
const { resolve } = require("path");
const { rejects } = require("assert");

// --- QUY TẮC MẬT KHẨU (dùng chung cho register & updatepassword) -----------
// Cùng một quy tắc được lặp lại ở FRONTEND (SignUpForm.jsx, Profile.jsx).
// Kiểm tra 2 nơi là CỐ Ý:
//   - FE kiểm tra để báo lỗi tức thì, trải nghiệm mượt (không cần đợi mạng)
//   - BE kiểm tra vì FE có thể bị bỏ qua (Postman/DevTools) -> BE mới là chốt chặn thật
// Quy tắc mật khẩu (Mức A): >= 8 ký tự, có ít nhất 1 chữ và 1 số.
const PASSWORD_RULE_MESSAGE =
  "Mật khẩu phải có ít nhất 8 ký tự, bao gồm cả chữ và số.";
const isValidPassword = (pw) =>
  typeof pw === "string" &&
  pw.length >= 8 &&
  /[a-zA-Z]/.test(pw) &&
  /[0-9]/.test(pw);

// --- QUY TẮC CHỐNG SPAM ĐẶT HÀNG (kiểm tra trong postOrder) -----------------
// 1. Hai lần đặt hàng của cùng một tài khoản phải cách nhau tối thiểu 60 giây.
// 2. Mỗi tài khoản có tối đa 3 đơn "Chờ xác nhận" cùng lúc; muốn đặt thêm thì
//    đợi cửa hàng xác nhận hoặc hủy bớt đơn cũ.
// Vi phạm -> trả 429 (Too Many Requests).
const ORDER_COOLDOWN_SECONDS = 60;
const MAX_PENDING_ORDERS = 3;
const PENDING_STATUS = "Chờ xác nhận";
// Tài khoản đang có một request đặt hàng chưa xử lý xong. Chặn trường hợp gửi
// nhiều request CÙNG LÚC: tất cả đều đọc DB trước khi đơn đầu tiên được ghi.
const orderingUsers = new Set();

// Lỗi nghiệp vụ có mã HTTP riêng; ném trong transaction để vừa rollback vừa
// báo đúng lý do cho người dùng.
class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const sendOrderError = (res, error, fallback) => {
  if (error instanceof OrderError) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(fallback, error);
  return res.status(500).json({ error: fallback });
};

// --- AI ĐƯỢC CHUYỂN ĐƠN TỪ TRẠNG THÁI NÀO SANG TRẠNG THÁI NÀO --------------
// Không có trong bảng này = không được phép (nhảy cóc, đi lùi, bấm 2 lần...).
const ADMIN_TRANSITIONS = {
  "Chờ xác nhận": "Đang xử lý",
  "Đang xử lý": "Đang giao",
};
const CUSTOMER_TRANSITIONS = {
  "Chờ xác nhận": "Đã hủy",
  "Đang giao": "Đã giao",
};

// Cộng số lượng theo mã món: 2 ly size S + 3 ly size L của cùng món = 5.
const sumQuantityByProduct = (lines) => {
  const totals = new Map();
  for (const { idsp, quantity } of lines) {
    totals.set(idsp, (totals.get(idsp) || 0) + quantity);
  }
  return totals;
};

// ⭐ Dựng lại các dòng của đơn từ database. Chỉ nhận từ client: mã món, size,
// topping, ghi chú, số lượng. Tên, ảnh và GIÁ đều lấy ở server.
const buildOrderLines = async (cart) => {
  for (const item of cart) {
    const toppings = item?.toppings ?? [];
    const valid =
      Number.isInteger(item?.idsp) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      (!item.size || SIZE_PRICES.has(item.size)) &&
      Array.isArray(toppings) &&
      new Set(toppings).size === toppings.length &&
      toppings.every((name) => TOPPING_PRICES.has(name));
    if (!valid) throw new OrderError(400, "Giỏ hàng có món không hợp lệ.");
  }

  const [products] = await db
    .promise()
    .query(
      "SELECT idsp, tensp, hinhanh, giaban, soluong FROM SanPham WHERE idsp IN (?)",
      [cart.map((item) => item.idsp)]
    );
  const productById = new Map(products.map((p) => [p.idsp, p]));

  const lines = cart.map((item) => {
    const product = productById.get(item.idsp);
    if (!product) {
      throw new OrderError(
        409,
        "Giỏ hàng có món không còn bán, vui lòng xóa món đó rồi đặt lại."
      );
    }
    const toppings = item.toppings ?? [];
    const price =
      Number(product.giaban) +
      (SIZE_PRICES.get(item.size) || 0) +
      toppings.reduce((sum, name) => sum + TOPPING_PRICES.get(name), 0);

    // Giá khách nhìn thấy khác giá thật (bị sửa, hoặc cửa hàng vừa đổi giá):
    // từ chối thay vì âm thầm thu số tiền khác.
    if (Number(item.giaban) !== price) {
      throw new OrderError(
        409,
        `Giá của "${product.tensp}" không khớp với cửa hàng. Vui lòng xóa món này khỏi giỏ rồi thêm lại.`
      );
    }

    // Tên lưu trong đơn: "Trà Sữa Matcha (Size L, Kem cheese) — Ghi chú: ít đá"
    const options = [item.size && `Size ${item.size}`, ...toppings].filter(Boolean);
    const note = String(item.note || "").trim();
    const name =
      product.tensp +
      (options.length ? ` (${options.join(", ")})` : "") +
      (note ? ` — Ghi chú: ${note}` : "");

    return {
      idsp: product.idsp,
      hinhanh: product.hinhanh,
      tensanpham: [...name].slice(0, 200).join(""), // cột tensanpham dài tối đa 200
      price,
      quantity: item.quantity,
    };
  });

  for (const [idsp, quantity] of sumQuantityByProduct(lines)) {
    const { tensp, soluong } = productById.get(idsp);
    if (quantity > soluong) {
      throw new OrderError(
        409,
        `"${tensp}" chỉ còn ${Math.max(0, soluong)} phần, không đủ cho đơn của bạn.`
      );
    }
  }
  return lines;
};

module.exports = {
  // ==========================================================================
  // [A1] ĐĂNG NHẬP — POST /login
  // --------------------------------------------------------------------------
  // LUỒNG 4 BƯỚC:
  //   1. Kiểm tra thiếu email/mật khẩu             -> 400
  //   2. Tìm user theo email                        -> không có: 400
  //   3. bcrypt.compare(mật khẩu nhập, hash trong DB) -> sai: 400
  //   4. Ký JWT (payload: idnguoidung, role, ten) và trả về cho FE
  //
  // ĐIỂM CHÍNH VỀ BẢO MẬT: mật khẩu trong DB là HASH bcrypt, KHÔNG bao giờ
  // giải mã ngược được. bcrypt.compare tự lấy "salt" nhúng trong hash, băm lại
  // mật khẩu vừa nhập rồi so sánh -> đây là lý do 2 lần hash cùng 1 mật khẩu
  // vẫn ra chuỗi khác nhau mà vẫn đăng nhập được.
  // ==========================================================================
  // Login ---------
  Login: async (req, res) => {
    const { email, password } = req.body;

    // Bước 1: chặn request rỗng ngay, đỡ tốn 1 truy vấn DB
    if (!email || !password) {
      return res.status(400).send("Email và mật khẩu là bắt buộc.");
    }

    // Bước 2: tra cứu theo email (cột email có UNIQUE trong database.sql)
    db.query(
      "SELECT * FROM User WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) return res.status(500).send("Lỗi server.");
        if (results.length === 0) {
          // ⚠️ Thông báo tách bạch "không có user" / "sai mật khẩu" giúp dev dễ debug
          //    nhưng lại để lộ email nào đã tồn tại. Bản thương mại nên gộp thành
          //    một câu chung: "Email hoặc mật khẩu không đúng."
          return res.status(400).send("Không tìm thấy người dùng.");
        }

        const user = results[0];
        // Bước 3: so khớp mật khẩu thô với hash bcrypt trong DB
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return res.status(400).send("Mật khẩu không hợp lệ.");
        }

        const Name = user.ten;
        const role = user.role;

        // Bước 4: ký token. Payload gồm 3 trường mà middleware/controller cần sau này.
        // ⚠️ KHÔNG bao giờ đưa password (dù đã hash) vào payload — JWT chỉ được
        //    ký chứ KHÔNG mã hóa, ai cũng decode xem được nội dung.
        const token = jwt.sign(
          { idnguoidung: user.idnguoidung, role: user.role, ten: user.ten },
          process.env.JWT_SECRET || "your_jwt_secret",
          { expiresIn: "7d" } // token sống dài; phiên thực tế do idle-timeout 1h ở FE quyết định
        );
        res
          .status(200)
          .json({ token, Name, role, idnguoidung: user.idnguoidung });
      }
    );
  },

  // ==========================================================================
  // [A2] ĐĂNG KÝ — POST /register
  // --------------------------------------------------------------------------
  // LUỒNG: kiểm tra rỗng -> kiểm tra quy tắc mật khẩu -> kiểm tra email trùng
  //        -> bcrypt.hash (10 vòng salt) -> INSERT vào bảng User
  //
  // ⭐ Đây là API công khai nên KHÔNG đọc `role` từ req.body: tài khoản tự đăng
  //    ký luôn là "Customer", dù client có gửi role:"Admin".
  //    Muốn tạo Admin thì dùng POST /users (chỉ Admin gọi được).
  // ==========================================================================
  // Register endpoint
  register: (req, res) => {
    const { email, password, ten } = req.body;

    if (!email || !password || !ten) {
      return res.status(400).send("Email, password, and name are required.");
    }

    // Áp dụng đúng quy tắc mật khẩu đã khai báo ở đầu file
    if (!isValidPassword(password)) {
      return res.status(400).send(PASSWORD_RULE_MESSAGE);
    }

    // Kiểm tra email đã tồn tại chưa (tránh lỗi UNIQUE của MySQL, báo lỗi thân thiện hơn)
    // Check if user already exists
    db.query(
      "SELECT * FROM User WHERE email = ?",
      [email],
      (err, existingUser) => {
        if (err) {
          console.error("Error checking existing user:", err);
          return res.status(500).send("Server error.");
        }

        if (existingUser.length > 0) {
          return res.status(400).send("Tài khoản đã được sử dụng.");
        }

        // Băm mật khẩu với 10 vòng salt. Số vòng càng cao càng chậm -> càng khó
        // dò tìm bằng brute-force; 10 là mức cân bằng tiêu chuẩn.
        // Hash the password
        bcrypt.hash(password, 10, (err, hashedPassword) => {
          if (err) {
            console.error("Error hashing password:", err);
            return res.status(500).send("Server error.");
          }

          // Insert new user into database
          db.query(
            "INSERT INTO User (email, password, ten,role) VALUES (?, ?, ?, ?)",
            [email, hashedPassword, ten, "Customer"],
            (err, results) => {
              if (err) {
                console.error("Error inserting user:", err);
                return res.status(500).send("Server error.");
              }
              res.status(201).send("Registered successfully.");
            }
          );
        });
      }
    );
  },
  // ==========================================================================
  // [B1] DANH SÁCH SẢN PHẨM CHO KHÁCH — GET /getProduct  (công khai)
  // --------------------------------------------------------------------------
  // Dùng ở Pages/ListProducts, Home/FeaturedProducts.
  // INNER JOIN Type: lấy thêm tên danh mục (type_name) để FE gom nhóm & lọc chip.
  // ⚠️ Vì là INNER JOIN nên sản phẩm có idType = NULL sẽ BỊ ẨN khỏi thực đơn.
  //    Tình huống này xảy ra khi Admin xóa 1 loại (FK có ON DELETE SET NULL).
  //    Muốn hiện hết thì đổi sang LEFT JOIN.
  // ⚠️ Chưa phân trang: trả về toàn bộ bảng. Vài chục món thì ổn, vài nghìn thì chậm.
  // ==========================================================================
  getProduct: (req, res) => {
    const query =
      "SELECT SanPham.*, Type.type_name FROM   SanPham INNER JOIN   Type ON  SanPham.idType = Type.idType";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  // ==========================================================================
  // [B2] MÔ TẢ CHI TIẾT 1 SẢN PHẨM — GET /getDetailProduct?idsp=...
  // --------------------------------------------------------------------------
  // Chỉ trả về phần MÔ TẢ (motasanpham, thuonghieu) từ bảng SanPhamChiTiet.
  // Phần thông tin cơ bản (tên, giá, ảnh, số lượng) FE đã có sẵn vì được
  // truyền qua router state khi bấm từ trang danh sách:
  //   navigate("/list-products/detail", { state: { product } })
  // Rồi Pages/Detail/ProductDetail.jsx trộn 2 nguồn:  {...product, ...DetailProduct}
  //
  // ⚠️ HỆ QUẢ: vào thẳng URL /list-products/detail (F5 hoặc dán link) sẽ TRẮNG
  //    TRANG vì location.state = null. Cách sửa: chuyển sang /detail/:idsp và
  //    gọi API lấy đầy đủ thông tin.
  // ==========================================================================
  getDetailProduct: (req, res) => {
    const { idsp } = req.query;
    const query = "SELECT * FROM SanPhamChiTiet WHERE idsp = ?";
    db.query(query, [idsp], (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },
  getTintuc: (req, res) => {
    const query = "SELECT * FROM TinTuc";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },
  getType: (req, res) => {
    const query = "SELECT * FROM Type";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  // ==========================================================================
  // [A3] XEM HỒ SƠ — GET /getProfile?Name=...   (requireAuth)
  // --------------------------------------------------------------------------
  // ⚠️ TOÀN BỘ NHÓM HỒ SƠ + ĐƠN HÀNG CỦA DỰ ÁN ĐỀU ĐỊNH DANH NGƯỜI DÙNG BẰNG
  //    `ten` (tên hiển thị) LẤY TỪ CLIENT, chứ không dùng req.user.idnguoidung
  //    trong token. Đây là điểm thiết kế quan trọng nhất cần nêu khi báo cáo:
  //      - Cột `ten` KHÔNG UNIQUE -> 2 người trùng tên sẽ đọc/ghi đè hồ sơ nhau.
  //      - Đã đăng nhập là truyền tên bất kỳ để xem hồ sơ người khác.
  //    Cách sửa chuẩn: bỏ tham số Name, dùng WHERE idnguoidung = req.user.idnguoidung.
  // ==========================================================================
  getProfile: (req, res) => {
    const { Name } = req.query;
    // Chỉ lấy đúng các cột cần hiển thị, KHÔNG lấy cột password
    // để tránh lộ hash mật khẩu ra phía client (xem F12 → Network).
    const query =
      "SELECT idnguoidung, email, ten, tuoi, gioitinh, ngaysinh, sdt, role FROM User WHERE ten = ?";
    db.query(query, [Name], (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  // ==========================================================================
  // [A4] CẬP NHẬT HỒ SƠ — POST /updateProfile   (requireAuth)
  // --------------------------------------------------------------------------
  // Chỉ cho sửa 4 trường phụ: tuổi, giới tính, ngày sinh, SĐT.
  // Email / tên / vai trò KHÔNG cho sửa ở đây — đúng thiết kế, vì `ten` đang
  // được dùng làm khóa tra cứu ở khắp nơi, đổi tên sẽ mất liên kết dữ liệu.
  // ⚠️ Server KHÔNG kiểm tra lại định dạng SĐT / tuổi khớp ngày sinh —
  //    toàn bộ ràng buộc đó chỉ nằm ở Pages/Profile/Profile.jsx (frontend).
  // ==========================================================================
  updateProfile: (req, res) => {
    const { formData, Name } = req.body;
    const { tuoi, gioitinh, ngaysinh, sdt } = formData;
    // console.log(Name, formData);
    const query = `
      UPDATE User 
      SET tuoi = ?, gioitinh = ?, ngaysinh = ?, sdt = ? 
      WHERE ten = ?
    `;

    db.query(query, [tuoi, gioitinh, ngaysinh, sdt, Name], (err, result) => {
      if (err) {
        console.error(err);
        res
          .status(500)
          .send({ message: "Cập nhật không thành công", error: err });
      } else {
        res.status(200).send({ message: "Cập nhật thành công", result });
      }
    });
  },
  // ==========================================================================
  // [A5] ĐỔI MẬT KHẨU — POST /updatepassword   (requireAuth)
  // --------------------------------------------------------------------------
  // Đây là hàm có LUỒNG CALLBACK LỒNG SÂU NHẤT dự án — 4 tầng:
  //
  //   db.query(SELECT password)            <- tầng 1: lấy hash hiện tại
  //     └─ bcrypt.compare(oldPassword)     <- tầng 2: xác thực mật khẩu cũ
  //          └─ bcrypt.hash(newPassword)   <- tầng 3: băm mật khẩu mới
  //               └─ db.query(UPDATE)      <- tầng 4: ghi xuống DB
  //
  // TẠI SAO PHẢI NHẬP MẬT KHẨU CŨ? Vì token có hạn tới 7 ngày; nếu ai đó mượn
  // được máy đang mở sẵn, họ vẫn không đổi được mật khẩu nếu không biết mật khẩu cũ.
  // ==========================================================================
  updatepassword: (req, res) => {
    const { oldPassword, newPassword, Name } = req.body;

    // Bắt buộc nhập mật khẩu cũ để xác thực
    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .send({ message: "Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới." });
    }

    if (!isValidPassword(newPassword)) {
      return res
        .status(400)
        .send({ message: "Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm cả chữ và số." });
    }

    // 1. Lấy mật khẩu (hash) hiện tại của người dùng
    db.query("SELECT password FROM User WHERE ten = ?", [Name], (selErr, rows) => {
      if (selErr) {
        console.error("Lỗi truy vấn lấy mật khẩu:", selErr);
        return res
          .status(500)
          .send({ message: "Cập nhật không thành công", error: selErr });
      }
      if (!rows || rows.length === 0) {
        return res.status(404).send({ message: "Không tìm thấy người dùng." });
      }

      // 2. So sánh mật khẩu cũ với hash trong DB
      bcrypt.compare(oldPassword, rows[0].password, (cmpErr, isMatch) => {
        if (cmpErr) {
          console.error("Lỗi so sánh mật khẩu:", cmpErr);
          return res
            .status(500)
            .send({ message: "Cập nhật không thành công", error: cmpErr });
        }
        if (!isMatch) {
          return res.status(400).send({ message: "Mật khẩu cũ không đúng." });
        }

        // 3. Mật khẩu cũ đúng → hash mật khẩu mới rồi cập nhật
        bcrypt.hash(newPassword, 10, (hashErr, hashednewPassword) => {
          if (hashErr) {
            console.error("Hash mật khẩu mới thất bại:", hashErr);
            return res
              .status(500)
              .send({ message: "Cập nhật không thành công", error: hashErr });
          }

          const query = `
        UPDATE User
        SET password = ?
        WHERE ten = ?
      `;

          db.query(query, [hashednewPassword, Name], (queryErr, result) => {
            if (queryErr) {
              console.error("Lỗi truy vấn cập nhật:", queryErr);
              return res
                .status(500)
                .send({ message: "Cập nhật không thành công", error: queryErr });
            }

            res.status(200).send({ message: "Cập nhật thành công", result });
          });
        });
      });
    });
  },

  // ==========================================================================
  // [C1] XEM ĐƠN HÀNG CỦA TÔI — GET /order/:name   (requireAuth)
  // --------------------------------------------------------------------------
  // Đây là bài toán kinh điển "N+1 query", ở đây giải bằng 3 truy vấn:
  //   1. SELECT idnguoidung FROM User WHERE idnguoidung = ? (id lấy từ token)
  //   2. SELECT * FROM DonHang WHERE idnguoidung = ?       (lấy các đơn)
  //   3. SELECT * FROM DonHangChiTiet WHERE iddonhang IN (?,?,?)  <- gom 1 lần
  //      rồi dùng .filter() trong JavaScript để ghép detail vào từng đơn.
  //
  // KỸ THUẬT ĐÁNG NÓI: placeholders = orderIds.map(()=>"?").join(",")
  //   Sinh chuỗi "?,?,?" đúng bằng số đơn để dùng với IN (...).
  //   Đây là cách LÀM ĐÚNG — nếu nối trực tiếp id vào chuỗi SQL sẽ hở SQL Injection.
  //
  // ⚠️ Nếu orderIds rỗng thì trả mảng [] luôn, vì `IN ()` là cú pháp SQL lỗi.
  // Tham số :name trên URL chỉ còn để tương thích, không dùng để tra cứu nữa.
  // ==========================================================================
  getOrder: (req, res) => {
    // Lấy theo id trong token để khớp với postOrder (đơn cũng được ghi theo id này)
    db.execute(
      "SELECT idnguoidung FROM User WHERE idnguoidung = ?",
      [req.user.idnguoidung],
      (err, userRows) => {
        if (err) {
          console.error("Error finding user:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi tìm người dùng" });
        }

        if (userRows.length === 0) {
          return res.status(404).json({ error: "Không tìm thấy người dùng" });
        }

        const idnguoidung = userRows[0].idnguoidung;
        db.execute(
          "SELECT * FROM DonHang WHERE idnguoidung = ?",
          [idnguoidung],
          (err, orders) => {
            if (err) {
              console.error("Error fetching orders:", err);
              return res
                .status(500)
                .json({ error: "Đã xảy ra lỗi khi lấy đơn hàng" });
            }

            const orderIds = orders.map((order) => order.iddonhang);

            // Sinh chuỗi "?,?,?" khớp số lượng đơn để dùng cho mệnh đề IN
            if (orderIds.length > 0) {
              const placeholders = orderIds.map(() => "?").join(",");
              db.query(
                `SELECT * FROM DonHangChiTiet WHERE iddonhang IN (${placeholders})`,
                orderIds,
                (err, orderDetails) => {
                  if (err) {
                    console.error("Error fetching order details:", err);
                    return res.status(500).json({
                      error: "Đã xảy ra lỗi khi lấy chi tiết đơn hàng",
                    });
                  }

                  // Ghép chi tiết vào đúng đơn cha (làm ở tầng JS, không phải SQL)
                  orders.forEach((order) => {
                    order.details = orderDetails.filter(
                      (detail) => detail.iddonhang === order.iddonhang
                    );
                  });

                  res.status(200).json(orders);
                }
              );
            } else {
              res.status(200).json([]);
            }
          }
        );
      }
    );
  },

  // ==========================================================================
  // [C2] ⭐ ĐẶT HÀNG — POST /order   (requireAuth)   ← CHỨC NĂNG TRỌNG TÂM
  // --------------------------------------------------------------------------
  // LUỒNG ĐẦY ĐỦ TỪ ĐẦU ĐẾN CUỐI:
  //
  //   Cart.jsx (FE)                          postOrder (BE)
  //   ─────────────                          ──────────────
  //   gom cart từ CartContext         →      ① validate thông tin nhận hàng
  //   nhập địa chỉ/tên/SĐT người nhận →      ② kiểm tra quy tắc chống spam (429)
  //                                          ③ tính lại giá, kiểm tra kho (409)
  //   POST /order                     →      ④ INSERT DonHang + DonHangChiTiet
  //   clearCart() + chuyển /Orders    ←      ⑤ trả 200
  //
  // TẠI SAO TÁCH 2 BẢNG (DonHang / DonHangChiTiet)?
  //   Quan hệ 1–N: 1 đơn có nhiều dòng sản phẩm. Chi tiết đơn LƯU BẢN SAO
  //   tensanpham/price/hinhanh tại thời điểm mua (snapshot) để sau này Admin đổi
  //   giá hay xóa món thì hóa đơn cũ vẫn đúng. Cột idsp lưu kèm để trừ kho.
  //
  // ⭐ KHÔNG TIN TIỀN DO CLIENT GỬI: server tự lấy giá trong bảng SanPham, cộng
  //   phụ phí size/topping (menuOptions.js) rồi tính tổng. Lệch giá -> 409.
  //
  // ⭐ TRANSACTION: đơn và chi tiết được ghi cùng nhau. Lỗi giữa chừng thì
  //   rollback, không để lại đơn thiếu món.
  //
  // ⚠️ Kho được KIỂM TRA lúc đặt nhưng chỉ TRỪ khi Admin chuyển "Đang giao".
  // ⚠️ Khung voucher đang ẩn nên server chưa trừ giảm giá. Khi bật lại
  //    SHOW_VOUCHER ở Cart.jsx thì phải gửi mã lên và tính giảm giá tại đây.
  // ==========================================================================
  postOrder: async (req, res) => {
    const { cart, diachinhan, tennguoinhan, sdtnguoinhan } = req.body;
    // Lấy từ token, KHÔNG lấy tên do client gửi: nếu không, chỉ cần đổi tên
    // trong request là né được quy tắc chống spam.
    const { idnguoidung } = req.user;

    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ error: "Giỏ hàng đang trống." });
    }
    if (!String(diachinhan || "").trim() || !String(tennguoinhan || "").trim()) {
      return res
        .status(400)
        .json({ error: "Bạn cần nhập đầy đủ thông tin nhận hàng." });
    }

    // Kiểm tra số điện thoại ở phía server: bắt đầu bằng số 0 và đủ 10 chữ số
    // (dùng đúng điều kiện như form đặt hàng ở frontend)
    if (!/^0\d{9}$/.test(sdtnguoinhan || "")) {
      return res.status(400).json({
        error:
          "Số điện thoại không hợp lệ (phải gồm 10 chữ số và bắt đầu bằng số 0).",
      });
    }

    if (orderingUsers.has(idnguoidung)) {
      return res.status(429).json({
        error: "Đơn hàng trước của bạn đang được xử lý, vui lòng đợi giây lát.",
      });
    }
    orderingUsers.add(idnguoidung);

    try {
      // Tính thời gian bằng đồng hồ của MySQL để không lệch múi giờ với Node.
      // LEFT JOIN để phân biệt "chưa có đơn nào" với "tài khoản không còn tồn tại".
      const [rows] = await db.promise().execute(
        `SELECT u.idnguoidung,
                COALESCE(SUM(dh.trangthai = ?), 0) AS sodoncho,
                TIMESTAMPDIFF(SECOND, MAX(dh.created_at), NOW()) AS sogiay
         FROM User u
         LEFT JOIN DonHang dh ON dh.idnguoidung = u.idnguoidung
         WHERE u.idnguoidung = ?
         GROUP BY u.idnguoidung`,
        [PENDING_STATUS, idnguoidung]
      );
      if (rows.length === 0) {
        throw new OrderError(404, "Không tìm thấy người dùng");
      }

      const { sodoncho, sogiay } = rows[0];
      if (Number(sodoncho) >= MAX_PENDING_ORDERS) {
        throw new OrderError(
          429,
          `Bạn đang có ${sodoncho} đơn chờ xác nhận (tối đa ${MAX_PENDING_ORDERS}). Vui lòng đợi cửa hàng xác nhận hoặc hủy bớt đơn trước khi đặt thêm.`
        );
      }
      if (sogiay !== null && sogiay < ORDER_COOLDOWN_SECONDS) {
        throw new OrderError(
          429,
          `Bạn vừa đặt hàng, vui lòng đợi ${
            ORDER_COOLDOWN_SECONDS - sogiay
          } giây nữa rồi đặt tiếp.`
        );
      }

      const lines = await buildOrderLines(cart);
      const solongsanpham = lines.reduce((sum, l) => sum + l.quantity, 0);
      const tongtien = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

      await db.withTransaction(async (conn) => {
        const [order] = await conn.execute(
          "INSERT INTO DonHang (idnguoidung, solongsanpham, tongtien, trangthai, diachinhan, tennguoinhan, sdtnguoinhan) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [
            idnguoidung,
            solongsanpham,
            tongtien,
            PENDING_STATUS, // server tự đặt, không nhận trạng thái từ client
            diachinhan,
            tennguoinhan,
            sdtnguoinhan,
          ]
        );
        for (const line of lines) {
          await conn.execute(
            "INSERT INTO DonHangChiTiet (iddonhang, idsp, hinhanh, tensanpham, price, Quantity) VALUES (?, ?, ?, ?, ?, ?)",
            [
              order.insertId,
              line.idsp,
              line.hinhanh,
              line.tensanpham,
              line.price,
              line.quantity,
            ]
          );
        }
      });

      res.status(200).json({ message: "Đã thêm đơn hàng thành công" });
    } catch (error) {
      sendOrderError(res, error, "Đã xảy ra lỗi khi thêm đơn hàng");
    } finally {
      orderingUsers.delete(idnguoidung);
    }
  },
  // ==========================================================================
  // [C3] ⭐ ĐỔI TRẠNG THÁI ĐƠN + TRỪ KHO — PUT /order/:iddonhang  (requireAuth)
  // --------------------------------------------------------------------------
  // MỘT ENDPOINT PHỤC VỤ CẢ 2 VAI TRÒ:
  //   Admin (OrdersManagerment.jsx): Chờ xác nhận → Đang xử lý → Đang giao
  //   Khách (Pages/Cart/Orders.jsx): Chờ xác nhận → Đã hủy
  //                                  Đang giao    → Đã giao (bấm "Đã nhận hàng")
  //
  // SƠ ĐỒ VÒNG ĐỜI ĐƠN HÀNG:
  //   Chờ xác nhận ──Admin──> Đang xử lý ──Admin──> Đang giao ──Khách──> Đã giao
  //        │                                            ▲
  //        └──Khách hủy──> Đã hủy                        │
  //                                              ★ TRỪ KHO TẠI ĐÂY
  //
  // BA LỚP KIỂM TRA:
  //   ① Đơn có tồn tại không?                         -> 404
  //   ② Khách chỉ được đụng vào đơn CỦA MÌNH          -> 403
  //   ③ Bước chuyển có trong bảng cho phép ở đầu file -> 409
  //
  // ⭐ TRỪ KHO: theo idsp, chỉ ở mốc "Đang giao" (hàng thực sự xuất kho). Khách
  //   hủy ở bước trước thì kho không đổi nên không phải hoàn lại.
  //   - `AND soluong >= ?` : không đủ hàng thì UPDATE 0 dòng -> báo lỗi, rollback.
  //   - `FOR UPDATE`       : khóa dòng đơn. Bấm "Giao hàng" 2 lần thì lần sau phải
  //     chờ và thấy trạng thái đã đổi -> 409, kho không bị trừ 2 lần.
  // ==========================================================================
  updateOrderbyId: async (req, res) => {
    const { iddonhang } = req.params;
    const { trangthai } = req.body;
    const { idnguoidung, role } = req.user;
    const isAdmin = role === "Admin";

    try {
      await db.withTransaction(async (conn) => {
        const [[order]] = await conn.execute(
          "SELECT idnguoidung, trangthai FROM DonHang WHERE iddonhang = ? FOR UPDATE",
          [iddonhang]
        );
        if (!order) throw new OrderError(404, "Không tìm thấy đơn hàng.");

        const isOwner = order.idnguoidung === idnguoidung;
        if (!isAdmin && !isOwner) {
          throw new OrderError(403, "Bạn không có quyền sửa đơn hàng này.");
        }

        const allowed =
          (isAdmin && ADMIN_TRANSITIONS[order.trangthai] === trangthai) ||
          (isOwner && CUSTOMER_TRANSITIONS[order.trangthai] === trangthai);
        if (!trangthai || !allowed) {
          throw new OrderError(
            409,
            `Đơn đang ở trạng thái "${order.trangthai}", không thể thực hiện thao tác này.`
          );
        }

        // ★ NHÁNH TRỪ KHO
        if (trangthai === "Đang giao") {
          // idsp = NULL là món đã bị xóa khỏi cửa hàng -> không còn kho để trừ
          const [details] = await conn.execute(
            `SELECT idsp, Quantity AS quantity FROM DonHangChiTiet
             WHERE iddonhang = ? AND idsp IS NOT NULL ORDER BY idsp`,
            [iddonhang]
          );
          for (const [idsp, quantity] of sumQuantityByProduct(details)) {
            const [updated] = await conn.execute(
              "UPDATE SanPham SET soluong = soluong - ? WHERE idsp = ? AND soluong >= ?",
              [quantity, idsp, quantity]
            );
            if (updated.affectedRows === 0) {
              const [[product]] = await conn.execute(
                "SELECT tensp, soluong FROM SanPham WHERE idsp = ?",
                [idsp]
              );
              throw new OrderError(
                409,
                `Không đủ hàng để giao: "${product.tensp}" còn ${product.soluong}, đơn cần ${quantity}.`
              );
            }
          }
        }

        await conn.execute(
          "UPDATE DonHang SET trangthai = ? WHERE iddonhang = ?",
          [trangthai, iddonhang]
        );
      });
      res.status(200).json({ message: "Cập nhật đơn hàng thành công" });
    } catch (error) {
      sendOrderError(res, error, "Đã xảy ra lỗi khi cập nhật đơn hàng");
    }
  },
  // ==========================================================================
  // [X] deleteProduct — HÀM CHẾT (DEAD CODE), KHÔNG ĐƯỢC GỌI Ở ĐÂU
  // --------------------------------------------------------------------------
  // router.js đăng ký DELETE /Product/:idsp trỏ tới AdminController.deleteProduct
  // (bản đó xóa cả SanPhamChiTiet trước rồi mới xóa SanPham).
  // Bản này còn SAI KỸ THUẬT: db.query của mysql2 dạng callback KHÔNG trả Promise,
  // nên `await db.query(...)` không thực sự chờ, khối try/catch cũng không bắt
  // được lỗi SQL. Nên xóa hàm này để tránh gây hiểu nhầm khi đọc code.
  // ==========================================================================
  deleteProduct: async (req, res) => {
    try {
      const { idsp } = req.params;

      const query = "DELETE FROM SanPham WHERE idsp = ?";
      await db.query(query, [idsp]);

      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Error deleting product" });
    }
  },
};
