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
  // ⚠️ ĐIỂM CẦN LƯU Ý: `role` được lấy TỪ req.body do client gửi lên.
  //    SignUpForm.jsx luôn gửi "Customer", nhưng nếu ai đó gọi thẳng API với
  //    role:"Admin" thì sẽ tự tạo được tài khoản quản trị.
  //    Cách sửa: bỏ role khỏi req.body, ép cứng "Customer" ở server.
  // ==========================================================================
  // Register endpoint
  register: (req, res) => {
    const { email, password, ten, role } = req.body;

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
            [email, hashedPassword, ten, role],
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
  //   tính tongtien                   →      ② kiểm tra quy tắc chống spam (429)
  //   nhập địa chỉ/tên/SĐT người nhận →      ③ INSERT DonHang (1 dòng)
  //   POST /order                     →      ④ INSERT DonHangChiTiet (N dòng)
  //   clearCart() + chuyển /Orders    ←      ⑤ trả 200
  //
  // TẠI SAO TÁCH 2 BẢNG (DonHang / DonHangChiTiet)?
  //   Quan hệ 1–N: 1 đơn có nhiều dòng sản phẩm. Chi tiết đơn LƯU BẢN SAO
  //   tensanpham/price/hinhanh tại thời điểm mua (snapshot), KHÔNG lưu idsp.
  //   Nhờ vậy sau này Admin đổi giá hay xóa món thì hóa đơn cũ vẫn đúng lịch sử.
  //
  // ⚠️ BA ĐIỂM YẾU CẦN NÊU KHI BÁO CÁO:
  //   (a) KHÔNG có TRANSACTION. Nếu INSERT DonHang xong mà chi tiết lỗi giữa
  //       chừng -> tồn tại đơn hàng RỖNG trong DB, không thể rollback.
  //       Sửa: db.beginTransaction() ... commit() / rollback().
  //   (b) `tongtien` do CLIENT gửi lên và server tin tuyệt đối. Người dùng có
  //       thể sửa request để đặt đơn 1.000.000đ với giá 1.000đ.
  //       Sửa: server tự truy vấn giá từ bảng SanPham rồi tính lại tổng.
  //   (c) KHÔNG kiểm tra tồn kho lúc đặt (chỉ kiểm ở CartContext phía FE) và
  //       kho chỉ bị trừ khi Admin chuyển sang "Đang giao" (xem hàm bên dưới).
  // ==========================================================================
  postOrder: async (req, res) => {
    const {
      cart,
      solongsanpham,
      tongtien,
      diachinhan,
      tennguoinhan,
      sdtnguoinhan,
    } = req.body;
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
    // "close" luôn được phát dù thành công, lỗi hay client ngắt kết nối
    res.on("close", () => orderingUsers.delete(idnguoidung));

    // Tính thời gian bằng đồng hồ của MySQL để không lệch múi giờ với Node.
    // LEFT JOIN để phân biệt "chưa có đơn nào" với "tài khoản không còn tồn tại".
    db.execute(
      `SELECT u.idnguoidung,
              COALESCE(SUM(dh.trangthai = ?), 0) AS sodoncho,
              TIMESTAMPDIFF(SECOND, MAX(dh.created_at), NOW()) AS sogiay
       FROM User u
       LEFT JOIN DonHang dh ON dh.idnguoidung = u.idnguoidung
       WHERE u.idnguoidung = ?
       GROUP BY u.idnguoidung`,
      [PENDING_STATUS, idnguoidung],
      (err, rows) => {
        if (err) {
          console.error("Error checking order limits:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi kiểm tra đơn hàng" });
        }

        if (rows.length === 0) {
          return res.status(404).json({ error: "Không tìm thấy người dùng" });
        }

        const { sodoncho, sogiay } = rows[0];
        if (Number(sodoncho) >= MAX_PENDING_ORDERS) {
          return res.status(429).json({
            error: `Bạn đang có ${sodoncho} đơn chờ xác nhận (tối đa ${MAX_PENDING_ORDERS}). Vui lòng đợi cửa hàng xác nhận hoặc hủy bớt đơn trước khi đặt thêm.`,
          });
        }
        if (sogiay !== null && sogiay < ORDER_COOLDOWN_SECONDS) {
          return res.status(429).json({
            error: `Bạn vừa đặt hàng, vui lòng đợi ${
              ORDER_COOLDOWN_SECONDS - sogiay
            } giây nữa rồi đặt tiếp.`,
          });
        }

        // Thêm đơn hàng vào bảng DonHang
        db.execute(
          "INSERT INTO DonHang (idnguoidung, solongsanpham, tongtien, trangthai,diachinhan,tennguoinhan,sdtnguoinhan) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [
            idnguoidung,
            solongsanpham,
            tongtien,
            PENDING_STATUS, // server tự đặt, không nhận trạng thái từ client
            diachinhan,
            tennguoinhan,
            sdtnguoinhan,
          ],
          (err, insertDonHang) => {
            if (err) {
              console.error("Error inserting order:", err);
              return res
                .status(500)
                .json({ error: "Đã xảy ra lỗi khi thêm đơn hàng" });
            }

            const iddonhang = insertDonHang.insertId;

            // BƯỚC ④: ghi N dòng chi tiết.
            // Vì db.execute là callback API, phải tự bọc từng lệnh vào Promise
            // rồi Promise.all(...) để đợi TẤT CẢ hoàn tất mới trả response.
            // Nếu không đợi, response có thể trả về trước khi ghi xong dữ liệu.
            // Lưu ý ánh xạ tên cột khác nhau giữa FE và DB:
            //   item.tensp  -> cột tensanpham
            //   item.giaban -> cột price      (đã gồm phụ phí size + topping)
            // Thêm chi tiết đơn hàng vào bảng DonHangChiTiet
            const promises = cart.map((item) => {
              return new Promise((resolve, reject) => {
                db.execute(
                  "INSERT INTO DonHangChiTiet (iddonhang, hinhanh, tensanpham, price, Quantity) VALUES (?, ?, ?, ?, ?)",
                  [
                    iddonhang,
                    item.hinhanh,
                    item.tensp,
                    item.giaban,
                    item.quantity,
                  ],
                  (err, result) => {
                    if (err) {
                      console.error("Error inserting order detail:", err);
                      reject(err);
                    } else {
                      resolve(result);
                    }
                  }
                );
              });
            });

            Promise.all(promises)
              .then(() => {
                res
                  .status(200)
                  .json({ message: "Đã thêm đơn hàng thành công" });
              })
              .catch((error) => {
                console.error("Error inserting order details:", error);
                res
                  .status(500)
                  .json({ error: "Đã xảy ra lỗi khi thêm chi tiết đơn hàng" });
              });
          }
        );
      }
    );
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
  // ⭐ LOGIC TRỪ KHO (phần quan trọng nhất của hàm này):
  //   CHỈ khi trangthai === "Đang giao" mới chạy nhánh phụ:
  //     1. Đọc DonHangChiTiet của đơn
  //     2. Với mỗi dòng: UPDATE SanPham SET soluong = soluong - Quantity
  //   Chọn mốc "Đang giao" nghĩa là hàng chỉ bị trừ khi thực sự xuất kho,
  //   khách hủy ở bước trước thì kho không đổi -> không phải hoàn ngược.
  //
  // ⚠️ BỐN VẤN ĐỀ CỦA HÀM NÀY (rất nên nêu trong phần "hạn chế & hướng phát triển"):
  //   (a) Trừ kho theo `tensp` chứ không theo `idsp`. Mà tên lưu trong chi tiết
  //       đơn đã bị Cart.jsx nối thêm "(Size L, Kem cheese) — Ghi chú: ..."
  //       => WHERE tensp = ? KHÔNG khớp dòng nào, kho KHÔNG bị trừ, mà vẫn báo
  //       "Cập nhật thành công" vì UPDATE 0 dòng không phải lỗi SQL.
  //   (b) Không có transaction: nửa chừng lỗi -> kho trừ dở dang.
  //   (c) Không chặn trạng thái nhảy cóc, không kiểm tra người gọi có sở hữu đơn.
  //       Bấm 2 lần "Đang giao" là trừ kho 2 lần.
  //   (d) soluong có thể xuống ÂM vì không kiểm tra tồn trước khi trừ.
  // ==========================================================================
  updateOrderbyId: (req, res) => {
    const iddonhang = req.params.iddonhang;
    const { trangthai } = req.body;

    db.execute(
      "UPDATE DonHang SET trangthai = ? WHERE iddonhang = ?",
      [trangthai, iddonhang],
      (err, result) => {
        if (err) {
          console.error("Error updating order:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi cập nhật đơn hàng" });
        }

        // ★ NHÁNH TRỪ KHO: chỉ chạy đúng 1 mốc trạng thái duy nhất
        if (trangthai === "Đang giao") {
          db.execute(
            "SELECT * FROM DonHangChiTiet WHERE iddonhang = ?",
            [iddonhang],
            (err, orderDetails) => {
              if (err) {
                console.error("Error fetching order details:", err);
                return res.status(500).json({
                  error: "Đã xảy ra lỗi khi lấy chi tiết đơn hàng",
                });
              }

              // Trừ tồn kho cho từng dòng chi tiết, chạy song song bằng Promise.all
              // Cập nhật số lượng sản phẩm trong bảng SanPham
              const promises = orderDetails.map((detail) => {
                return new Promise((resolve, reject) => {
                  db.execute(
                    // ⚠️ Khớp bằng TÊN (tensp) — xem cảnh báo (a) ở đầu hàm.
                    //    Cách sửa: lưu thêm cột idsp vào DonHangChiTiet rồi
                    //    UPDATE SanPham SET soluong = soluong - ? WHERE idsp = ?
                    "UPDATE SanPham SET soluong = soluong - ? WHERE tensp = ?",
                    [detail.Quantity, detail.tensanpham],
                    (err, result) => {
                      if (err) {
                        console.error(
                          `Error updating quantity for product ${detail.idsp}:`,
                          err
                        );
                        reject(err);
                      } else {
                        resolve(result);
                      }
                    }
                  );
                });
              });

              Promise.all(promises)
                .then(() => {
                  res
                    .status(200)
                    .json({ message: "Cập nhật đơn hàng thành công" });
                })
                .catch((error) => {
                  console.error("Error updating product quantities:", error);
                  res.status(500).json({
                    error: "Đã xảy ra lỗi khi cập nhật số lượng sản phẩm",
                  });
                });
            }
          );
        } else {
          res.status(200).json({ message: "Cập nhật đơn hàng thành công" });
        }
      }
    );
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
