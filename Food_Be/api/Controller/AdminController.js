// ============================================================================
// AdminController.js — NGHIỆP VỤ TRANG QUẢN TRỊ
// ----------------------------------------------------------------------------
// MỌI hàm trong file này đều được router.js bọc bằng requireAdmin
// (trừ LoginAdmin — vì lúc đăng nhập thì chưa có token để kiểm tra).
//
// GỒM 5 NHÓM:
//   1. getStats      -> số liệu Dashboard
//   2. LoginAdmin    -> đăng nhập cổng quản trị
//   3. CRUD Sản phẩm -> getProducts / createProduct / updateProduct / deleteProduct
//   4. CRUD Loại     -> createType / updateType / deleteType
//   5. CRUD Tin tức  -> postTinTuc / updateTinTuc / deleteTinTuc
//   6. CRUD Tài khoản-> getUsers / postUsers / updateUsers / deleteUsers
//   + getOrderAdmin  -> lấy toàn bộ đơn kèm chi tiết
// ============================================================================

const util = require("util");

const db = require("../Database");
const { request } = require("http");
const { response } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { resolve } = require("path");
const { rejects } = require("assert");
const fs = require("fs");

module.exports = {
  // ==========================================================================
  // [1] THỐNG KÊ DASHBOARD — GET /stats   (requireAdmin)
  // --------------------------------------------------------------------------
  // KỸ THUẬT: chạy 6 truy vấn SONG SONG, dùng biến đếm `done` làm "hàng rào"
  // (barrier) — khi nào done === số truy vấn thì mới res.json() một lần duy nhất.
  // Đây là cách xử lý bất đồng bộ THỦ CÔNG thay cho Promise.all (vì db là callback API).
  //
  // Ý NGHĨA TỪNG CHỈ SỐ:
  //   totalProducts  – tổng số món trong thực đơn
  //   totalUsers     – CHỈ đếm role='Customer' (không tính tài khoản admin)
  //   totalOrders    – tổng số đơn (mọi trạng thái)
  //   totalRevenue   – CHỈ cộng đơn 'Đã giao' => doanh thu THỰC THU, đơn đang
  //                    giao/đã hủy không tính. COALESCE(...,0) tránh trả NULL
  //                    khi chưa có đơn nào.
  //   ordersByStatus – GROUP BY để vẽ danh sách phân loại
  //   recentOrders   – 5 đơn mới nhất theo created_at
  //
  // ⚠️ Nếu 1 truy vấn lỗi, hàm gán results[key] = null rồi VẪN trả 200.
  //    FE dùng optional chaining (stats?.totalProducts ?? 0) nên không vỡ giao diện.
  // ⚠️ Doanh thu tính theo `tongtien` ĐÃ TRỪ voucher (giá trị FE gửi lúc đặt hàng).
  // ==========================================================================
  // Dashboard statistics
  getStats: (req, res) => {
    const queries = {
      totalProducts: "SELECT COUNT(*) AS count FROM SanPham",
      totalUsers:    "SELECT COUNT(*) AS count FROM User WHERE role = 'Customer'",
      totalOrders:   "SELECT COUNT(*) AS count FROM DonHang",
      totalRevenue:  "SELECT COALESCE(SUM(tongtien), 0) AS total FROM DonHang WHERE trangthai = 'Đã giao'",
      ordersByStatus:`SELECT trangthai, COUNT(*) AS count FROM DonHang GROUP BY trangthai`,
      recentOrders:  `SELECT dh.iddonhang, dh.tennguoinhan, dh.tongtien, dh.trangthai, dh.created_at
                      FROM DonHang dh ORDER BY dh.created_at DESC LIMIT 5`,
    };

    const results = {};
    const keys = Object.keys(queries);
    let done = 0; // biến đếm "hàng rào": đủ 6 mới trả response

    keys.forEach((key) => {
      db.query(queries[key], (err, rows) => {
        if (err) {
          console.error(`Stats query error [${key}]:`, err);
          results[key] = null;
        } else {
          // Bóc kết quả theo đúng hình dạng: mảng / 1 số tổng / 1 số đếm
          if (key === "ordersByStatus" || key === "recentOrders") {
            results[key] = rows; // trả nguyên mảng
          } else if (key === "totalRevenue") {
            results[key] = rows[0].total; // SUM -> cột `total`
          } else {
            results[key] = rows[0].count; // COUNT(*) -> cột `count`
          }
        }
        done++;
        // Chỉ khi truy vấn cuối cùng xong mới gửi kết quả về client
        if (done === keys.length) res.json(results);
      });
    });
  },

  // ==========================================================================
  // [2] ĐĂNG NHẬP QUẢN TRỊ — POST /loginAdmin   (công khai)
  // --------------------------------------------------------------------------
  // Giống hệt ProductController.Login, CHỈ KHÁC 2 điểm:
  //   + Chặn thêm: role === "Customer" -> 400 "Tài khoản không có quyền..."
  //   − Không trả idnguoidung (trang admin không cần dùng tới)
  // Lưu ý thứ tự kiểm tra: so mật khẩu TRƯỚC rồi mới xét vai trò — đúng chuẩn,
  // vì nếu xét vai trò trước thì kẻ tấn công dò được email nào là admin.
  // ==========================================================================
  LoginAdmin: (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email và mật khẩu là bắt buộc.");
    }

    db.query(
      "SELECT * FROM User WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) return res.status(500).send("Lỗi server.");
        if (results.length === 0) {
          return res.status(400).send("Không tìm thấy người dùng.");
        }

        const user = results[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return res.status(400).send("Mật khẩu không hợp lệ.");
        }
        if (user.role === "Customer") {
          return res.status(400).send("Tài khoản không có quyền đăng nhập.");
        }

        const Name = user.ten;
        const role = user.role;

        const token = jwt.sign(
          { idnguoidung: user.idnguoidung, role: user.role, ten: user.ten },
          process.env.JWT_SECRET || "your_jwt_secret",
          { expiresIn: "7d" } // token sống dài; phiên thực tế do idle-timeout 1h ở FE quyết định
        );
        res.status(200).json({ token, Name, role });
      }
    );
  },

  // ==========================================================================
  // [5] CRUD TIN TỨC — /Tintuc
  // --------------------------------------------------------------------------
  // req.file do multer tạo ra (đã chạy ở router). Chỉ lưu TÊN FILE vào DB,
  // không lưu đường dẫn tuyệt đối -> chuyển máy/deploy vẫn chạy được.
  // ==========================================================================
  postTinTuc: (req, res) => {
    const { name, day, hour } = req.body;
    const hinhanh = req.file ? req.file.filename : null;
    console.log(hinhanh);

    db.query(
      "INSERT INTO TinTuc (name, hinhanh, day, hour) VALUES (?, ?, ?, ?)",
      [name, hinhanh, day, hour],
      (err, result) => {
        if (err) {
          console.error("Error adding news:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi thêm tin tức mới" });
        }
        res.json({ message: "Thêm tin tức thành công" });
      }
    );
  },
  // ⚠️ LỖI LOGIC ĐÁNG CHÚ Ý — SO SÁNH VỚI updateProduct BÊN DƯỚI:
  //    Ở đây hinhanh = null khi admin KHÔNG chọn ảnh mới, mà câu UPDATE lại
  //    luôn SET hinhanh = ? => sửa mỗi cái tiêu đề cũng làm MẤT ẢNH cũ.
  //    updateProduct đã xử lý đúng: chỉ thêm ", hinhanh = ?" khi có req.file.
  //    Cách sửa: dựng query động y hệt updateProduct.
  updateTinTuc: (req, res) => {
    const idTintuc = req.params.id;
    const { name, day, hour } = req.body;
    const hinhanh = req.file ? req.file.filename : null;

    db.query(
      "UPDATE TinTuc SET name = ?, hinhanh = ?, day = ?, hour = ? WHERE idTintuc = ?",
      [name, hinhanh, day, hour, idTintuc],
      (err, result) => {
        if (err) {
          console.error("Error updating news:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi cập nhật tin tức" });
        }
        res.json({ message: "Cập nhật tin tức thành công" });
      }
    );
  },
  // Xóa tin tức: truy vấn SELECT hinhanh ban đầu là để xóa luôn file ảnh
  // trên ổ đĩa (fs.unlink), nhưng đoạn đó đã bị comment lại.
  // => Ảnh vẫn nằm trong thư mục hinhanhmonan/ sau khi xóa tin (rác file).
  deleteTinTuc: (req, res) => {
    const idTintuc = req.params.id;

    db.query(
      "SELECT hinhanh FROM TinTuc WHERE idTintuc = ?",
      idTintuc,
      (err, results) => {
        if (err) {
          console.error("Error fetching news:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi lấy tin tức" });
        }

        // // const hinhanhPath = `./assets/${results[0].hinhanh}`;

        // // fs.unlink(hinhanhPath, (err) => {
        // //   if (err) {
        // //     console.error("Error deleting image:", err);
        // //     return res
        // //       .status(500)
        // //       .json({ error: "Đã xảy ra lỗi khi xóa hình ảnh" });
        //   }

        db.query(
          "DELETE FROM TinTuc WHERE idTintuc = ?",
          idTintuc,
          (err, result) => {
            if (err) {
              console.error("Error deleting news:", err);
              return res
                .status(500)
                .json({ error: "Đã xảy ra lỗi khi xóa tin tức" });
            }
            res.json({ message: "Xóa tin tức thành công" });
          }
        );
      }
    );
  },
  // ==========================================================================
  // [3] CRUD SẢN PHẨM
  // --------------------------------------------------------------------------
  // getProducts — GET /getProductinadmin
  // Dùng LEFT JOIN (khác với getProduct bên ProductController dùng INNER JOIN):
  //   - LEFT JOIN SanPhamChiTiet: sản phẩm chưa có mô tả vẫn hiện ra
  //   - LEFT JOIN type          : sản phẩm chưa gán loại vẫn hiện ra
  // Đúng tinh thần trang quản trị: Admin phải THẤY ĐƯỢC HẾT để còn sửa,
  // trong khi trang khách chỉ hiện món đã hoàn chỉnh.
  //
  // ⚠️ Trả 404 khi bảng rỗng là chưa hợp lý — "không có sản phẩm nào" là kết
  //    quả bình thường, nên trả 200 với mảng rỗng.
  // ==========================================================================
  //hienthi sanpham
  getProducts: (req, res) => {
    // SQL query to fetch all products with details from SanPham and SanPhamChiTiet tables
    const query = `
    SELECT sp.idsp, sp.tensp, sp.hinhanh, sp.soluong, sp.giaban, sp.idType,
       tp.type_name, sct.motasanpham, sct.thuonghieu
FROM SanPham sp
LEFT JOIN SanPhamChiTiet sct ON sp.idsp = sct.idsp
LEFT JOIN type tp ON sp.idType = tp.idType;

    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error("Error fetching products:", err);
        return res.status(500).json({ error: "Error fetching products" });
      }

      if (results.length === 0) {
        return res.status(404).json({ error: "No products found" });
      }

      res.status(200).json({ products: results });
    });
  },
  // --------------------------------------------------------------------------
  // createProduct — POST /Product
  // Ghi vào 2 BẢNG theo trình tự bắt buộc:
  //   ① INSERT SanPham            -> lấy productInsertResult.insertId
  //   ② INSERT SanPhamChiTiet     -> dùng chính insertId đó làm khóa ngoại idsp
  // Phải lồng callback vì bước ② PHỤ THUỘC kết quả bước ①.
  // ⚠️ Không transaction: nếu ② lỗi thì ① đã ghi rồi -> sản phẩm thiếu mô tả.
  //    (updateProduct đã có sẵn cơ chế "vá": nếu không có dòng chi tiết thì INSERT bù)
  // --------------------------------------------------------------------------
  //sanpham
  createProduct: (req, res) => {
    const { tensp, soluong, idType, giaban, motasanpham, thuonghieu } =
      req.body;
    // Text ở req.body, file ảnh ở req.file — do multer tách ra
    const hinhanh = req.file ? req.file.filename : null;

    // Insert into SanPham table
    const insertProductQuery = `
      INSERT INTO SanPham (tensp, hinhanh, soluong, idType, giaban)
      VALUES (?, ?, ?, ?, ?)`;
    const productValues = [tensp, hinhanh, soluong, idType, giaban];
    db.query(insertProductQuery, productValues, (err, productInsertResult) => {
      if (err) {
        console.error("Lỗi khi thêm sản phẩm:", err);
        return res.status(500).json({ error: "Lỗi khi thêm sản phẩm" });
      }

      // Get the last inserted ID
      const lastInsertId = productInsertResult.insertId;

      // Insert into SanPhamChiTiet table
      const insertProductDetailQuery = `
        INSERT INTO SanPhamChiTiet (idsp, motasanpham, thuonghieu)
        VALUES (?, ?, ?)`;
      const productDetailValues = [lastInsertId, motasanpham, thuonghieu];
      db.query(insertProductDetailQuery, productDetailValues, (err) => {
        if (err) {
          console.error("Lỗi khi thêm chi tiết sản phẩm:", err);
          return res
            .status(500)
            .json({ error: "Lỗi khi thêm chi tiết sản phẩm" });
        }

        res.status(200).json({ message: "Thêm sản phẩm thành công" });
      });
    });
  },
  // --------------------------------------------------------------------------
  // updateProduct — PUT /Product/:idsp
  // ⭐ HAI KỸ THUẬT ĐÁNG NÊU KHI BÁO CÁO:
  //
  //   (1) DỰNG CÂU SQL ĐỘNG để GIỮ ẢNH CŨ:
  //       Chỉ khi admin thực sự chọn file mới (req.file tồn tại) thì mới nối
  //       thêm ", hinhanh = ?" vào câu UPDATE. Nếu không, cột hinhanh không bị
  //       đụng tới -> sửa giá/tên mà ảnh vẫn nguyên.
  //       (So sánh: updateTinTuc ở trên KHÔNG làm vậy nên bị mất ảnh.)
  //
  //   (2) "UPSERT" THỦ CÔNG cho bảng chi tiết:
  //       UPDATE SanPhamChiTiet trước; nếu result2.affectedRows === 0 nghĩa là
  //       sản phẩm này chưa từng có dòng chi tiết -> INSERT bù.
  //       Nhờ đó các sản phẩm cũ (nhập trực tiếp bằng SQL, thiếu mô tả) vẫn
  //       cập nhật được mà không báo lỗi.
  // --------------------------------------------------------------------------
  updateProduct: (req, res) => {
    console.log("AdminController.updateProduct req.body:", req.body);
    console.log("AdminController.updateProduct req.file:", req.file);
    const { idsp } = req.params;
    const { tensp, soluong, idType, giaban, motasanpham, thuonghieu } =
      req.body;

    // Phần cố định của câu lệnh (4 trường luôn được cập nhật)
    let query1 =
      "UPDATE SanPham SET tensp = ?, soluong = ?, idType = ?, giaban = ?";
    const params1 = [tensp, soluong, idType, giaban];

    // Kỹ thuật (1): chỉ thêm cột ảnh khi có file mới
    if (req.file) {
      const hinhanh = req.file.filename;
      query1 += ", hinhanh = ?";
      params1.push(hinhanh);
    }

    query1 += " WHERE idsp = ?";
    params1.push(idsp);

    // Dùng callback API của mysql2 (db = createConnection, không phải promise wrapper)
    db.query(query1, params1, (err1) => {
      if (err1) {
        console.error("Error updating product:", err1);
        return res.status(500).json({ error: "Error updating product" });
      }

      const query2 =
        "UPDATE SanPhamChiTiet SET motasanpham = ?, thuonghieu = ? WHERE idsp = ?";
      db.query(query2, [motasanpham, thuonghieu, idsp], (err2, result2) => {
        if (err2) {
          console.error("Error updating product detail:", err2);
          return res.status(500).json({ error: "Error updating product" });
        }

        // Kỹ thuật (2): UPDATE không chạm dòng nào -> chưa có chi tiết -> INSERT bù
        // Nếu sản phẩm chưa có dòng chi tiết thì thêm mới
        if (result2.affectedRows === 0) {
          db.query(
            "INSERT INTO SanPhamChiTiet (idsp, motasanpham, thuonghieu) VALUES (?, ?, ?)",
            [idsp, motasanpham, thuonghieu],
            (err3) => {
              if (err3) {
                console.error("Error inserting product detail:", err3);
                return res
                  .status(500)
                  .json({ error: "Error updating product" });
              }
              res
                .status(200)
                .json({ message: "Product updated successfully" });
            }
          );
        } else {
          res.status(200).json({ message: "Product updated successfully" });
        }
      });
    });
  },
  // --------------------------------------------------------------------------
  // deleteProduct — DELETE /Product/:idsp
  // Xóa theo thứ tự CON TRƯỚC → CHA SAU để không vi phạm khóa ngoại:
  //   ① DELETE SanPhamChiTiet WHERE idsp = ?
  //   ② DELETE SanPham        WHERE idsp = ?
  // (Thực ra schema đã khai ON DELETE CASCADE nên bước ① là dư, nhưng viết
  //  tường minh vẫn đúng và an toàn nếu sau này ai đó đổi ràng buộc.)
  //
  // ⚠️ Xóa cứng (hard delete): các bảng Favorites & BinhLuan cũng CASCADE theo,
  //    còn DonHangChiTiet thì KHÔNG mất vì nó lưu tên sản phẩm chứ không lưu idsp
  //    -> hóa đơn lịch sử vẫn nguyên vẹn. Đây là ưu điểm của thiết kế snapshot.
  //    Nếu muốn giữ luôn cả sản phẩm để thống kê, nên dùng "xóa mềm" (cột daxoa).
  // --------------------------------------------------------------------------
  deleteProduct: (req, res) => {
    const { idsp } = req.params;

    // Delete from SanPhamChiTiet table
    const query1 = "DELETE FROM SanPhamChiTiet WHERE idsp = ?";
    db.query(query1, [idsp], (err1) => {
      if (err1) {
        console.error("Lỗi khi xóa chi tiết sản phẩm:", err1);
        return res
          .status(500)
          .json({ error: "Đã xảy ra lỗi khi xóa sản phẩm" });
      }

      // Delete from SanPham table
      const query2 = "DELETE FROM SanPham WHERE idsp = ?";
      db.query(query2, [idsp], (err2) => {
        if (err2) {
          console.error("Lỗi khi xóa sản phẩm:", err2);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi xóa sản phẩm" });
        }

        res.status(200).json({ message: "Xóa sản phẩm thành công" });
      });
    });
  },

  // ==========================================================================
  // [4] CRUD LOẠI SẢN PHẨM (bảng Type)
  // --------------------------------------------------------------------------
  // Có validate cơ bản: type_name rỗng -> 400.
  // Cú pháp "INSERT INTO `type` SET ?" với object là tính năng riêng của mysql2,
  // thư viện tự escape giá trị nên vẫn an toàn trước SQL Injection.
  //
  // ⚠️ XÓA LOẠI: FK khai ON DELETE SET NULL, nên xóa loại sẽ khiến các sản phẩm
  //    thuộc loại đó có idType = NULL. Mà getProduct dùng INNER JOIN
  //    => những sản phẩm ấy BIẾN MẤT khỏi thực đơn khách hàng (dữ liệu vẫn còn
  //    trong DB, chỉ là không hiển thị). Đây là bẫy logic dễ bị hỏi khi bảo vệ.
  // ==========================================================================
  createType: (req, res) => {
    const { type_name } = req.body;
    if (!type_name) {
      res.status(400).json({ error: "type_name is required" });
      return;
    }
    db.query("INSERT INTO `type` SET ?", { type_name }, (err, result) => {
      if (err) {
        console.error("Error creating type:", err);
        res.status(500).json({ error: "Error creating type" });
        return;
      }
      res
        .status(201)
        .json({ message: "Type created successfully", id: result.insertId });
    });
  },
  updateType: (req, res) => {
    const { id } = req.params;
    const { type_name } = req.body;
    if (!type_name) {
      res.status(400).json({ error: "type_name is required" });
      return;
    }
    db.query(
      "UPDATE `type` SET `type_name` = ? WHERE `idType` = ?",
      [type_name, id],
      (err, result) => {
        if (err) {
          console.error("Error updating type:", err);
          res.status(500).json({ error: "Error updating type" });
          return;
        }
        res.json({ message: "Type updated successfully" });
      }
    );
  },
  deleteType: (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM `type` WHERE `idType` = ?", id, (err, result) => {
      if (err) {
        console.error("Error deleting type:", err);
        res.status(500).json({ error: "Error deleting type" });
        return;
      }
      res.json({ message: "Type deleted successfully" });
    });
  },

  // ==========================================================================
  // [7] ⭐ LẤY TOÀN BỘ ĐƠN KÈM CHI TIẾT — GET /getOrderAdmin  (requireAdmin)
  // --------------------------------------------------------------------------
  // CÁCH LÀM KHÁC HẲN getOrder bên ProductController — đáng để so sánh khi báo cáo:
  //
  //   getOrder (khách)  : 3 truy vấn riêng lẻ, ghép bằng .filter()
  //   getOrderAdmin     : 1 truy vấn LEFT JOIN + gom nhóm bằng .reduce()
  //
  // VẤN ĐỀ CỦA JOIN: SQL trả về BẢNG PHẲNG bị lặp thông tin đơn hàng —
  //   1 đơn có 3 món => 3 dòng, mỗi dòng lặp lại tennguoinhan, tongtien...
  //
  // .reduce() dựng lại cấu trúc LỒNG NHAU mà FE cần:
  //   - Chưa thấy iddonhang trong mảng tích lũy `acc` -> tạo object đơn mới
  //   - Đã có rồi -> chỉ push thêm 1 phần tử vào order.details
  //   - if (row.iddonhangchitiet) : bỏ qua dòng NULL do LEFT JOIN sinh ra khi
  //     đơn hàng chưa/không có chi tiết nào.
  // Kết quả: [{ iddonhang, tennguoinhan, ..., details: [{...}, {...}] }, ...]
  //
  // ⚠️ Lấy TẤT CẢ đơn không phân trang, không lọc — dữ liệu lớn sẽ nặng.
  //    console.log(ordersWithDetails) cũng nên bỏ khi chạy thật (đầy log).
  // ==========================================================================
  getOrderAdmin: (req, res) => {
    const sql = `
      SELECT dh.iddonhang, dh.idnguoidung, dh.solongsanpham, dh.trangthai, dh.tongtien,
             dh.diachinhan, dh.tennguoinhan, dh.sdtnguoinhan, dh.created_at, dh.updated_at,
             dhct.iddonhangchitiet, dhct.tensanpham, dhct.price, dhct.Quantity, dhct.hinhanh,
             dhct.created_at AS detail_created_at, dhct.updated_at AS detail_updated_at
      FROM DonHang dh
      LEFT JOIN DonHangChiTiet dhct ON dh.iddonhang = dhct.iddonhang
    `;

    db.query(sql, (error, results) => {
      if (error) {
        console.error("Error fetching orders with details:", error);
        res.status(500).json({ error: "Error fetching orders with details" });
        return;
      }

      // Biến kết quả thành một mảng chi tiết
      const ordersWithDetails = results.reduce((acc, row) => {
        // Tìm đơn hàng trong mảng đã có hay chưa
        let order = acc.find((o) => o.iddonhang === row.iddonhang);

        // Nếu chưa có, thêm mới đơn hàng vào mảng
        if (!order) {
          order = {
            iddonhang: row.iddonhang,
            idnguoidung: row.idnguoidung,
            solongsanpham: row.solongsanpham,
            trangthai: row.trangthai,
            tongtien: row.tongtien,
            diachinhan: row.diachinhan,
            tennguoinhan: row.tennguoinhan,
            sdtnguoinhan: row.sdtnguoinhan,
            created_at: row.created_at,
            updated_at: row.updated_at,
            details: [],
          };
          acc.push(order);
        }

        // Thêm chi tiết đơn hàng vào mảng chi tiết của đơn hàng
        if (row.iddonhangchitiet) {
          order.details.push({
            iddonhangchitiet: row.iddonhangchitiet,
            tensanpham: row.tensanpham,
            price: row.price,
            Quantity: row.Quantity,
            hinhanh: row.hinhanh,
            created_at: row.detail_created_at,
            updated_at: row.detail_updated_at,
          });
        }

        return acc;
      }, []);

      // Trả về kết quả là một mảng đơn hàng kèm chi tiết
      console.log(ordersWithDetails);
      res.json(ordersWithDetails);
    });
  },

  // ==========================================================================
  // [6] CRUD TÀI KHOẢN — /users   (requireAdmin)
  // --------------------------------------------------------------------------
  // ⚠️ BA ĐIỂM YẾU NGHIÊM TRỌNG CỦA NHÓM HÀM NÀY (nên nêu rõ trong báo cáo):
  //
  //   (a) getUsers dùng SELECT * -> TRẢ CẢ CỘT `password` (hash bcrypt) về
  //       trình duyệt. Mở F12 → Network là xem được toàn bộ hash.
  //       Đối chiếu: getProfile bên ProductController đã liệt kê cột tường minh
  //       để tránh đúng lỗi này. Sửa: SELECT idnguoidung, email, ten, ... (bỏ password).
  //
  //   (b) updateUsers ghi thẳng `password` từ req.body vào DB mà KHÔNG hash.
  //       Vì UserForm.jsx nạp sẵn hash cũ vào ô password, admin bấm "Cập nhật"
  //       mà không đổi gì thì hash được ghi lại -> may mắn vẫn đúng.
  //       Nhưng nếu admin gõ mật khẩu mới, DB sẽ lưu MẬT KHẨU DẠNG THÔ và
  //       người dùng đó KHÔNG THỂ đăng nhập nữa (vì bcrypt.compare so với chuỗi thô).
  //       Sửa: nếu password khác hash cũ thì bcrypt.hash trước khi UPDATE.
  //
  //   (c) `if (err) throw err;` bên trong callback bất đồng bộ KHÔNG được
  //       Express bắt -> làm SẬP CẢ TIẾN TRÌNH SERVER. Phải đổi thành
  //       `if (err) return res.status(500).json({ error: ... })`.
  // ==========================================================================
  getUsers: (req, res) => {
    const query = `SELECT * FROM User`; // ⚠️ xem cảnh báo (a)
    db.query(query, (err, results) => {
      if (err) throw err; // ⚠️ xem cảnh báo (c)
      res.json(results);
    });
  },
  // postUsers: có hash mật khẩu ĐÚNG CÁCH, và khéo léo trả về
  // `password: undefined` để không lộ mật khẩu trong response.
  postUsers: (req, res) => {
    const { email, password, ten, tuoi, gioitinh, ngaysinh, sdt, role } =
      req.body;

    bcrypt.hash(password, 10, (err, hash) => {
      if (err) {
        return res.status(500).json({ error: "Error hashing password" });
      }

      const query = `INSERT INTO User (email, password, ten, tuoi, gioitinh, ngaysinh, sdt, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      db.query(
        query,
        [email, hash, ten, tuoi, gioitinh, ngaysinh, sdt, role],
        (err, result) => {
          if (err) {
            return res
              .status(500)
              .json({ error: "Error inserting user into database" });
          }
          res.json({ id: result.insertId, ...req.body, password: undefined });
        }
      );
    });
  },
  updateUsers: (req, res) => {
    const { id } = req.params;
    const { email, password, ten, tuoi, gioitinh, ngaysinh, sdt, role } =
      req.body;
    // ⚠️ password KHÔNG được hash lại — xem cảnh báo (b) ở trên
    const query = `UPDATE User SET email = ?, password = ?, ten = ?, tuoi = ?, gioitinh = ?, ngaysinh = ?, sdt = ?, role = ? WHERE idnguoidung = ?`;
    db.query(
      query,
      [email, password, ten, tuoi, gioitinh, ngaysinh, sdt, role, id],
      (err) => {
        if (err) throw err;
        res.sendStatus(200);
      }
    );
  },
  // ⚠️ Xóa tài khoản kéo theo CASCADE: DonHang → DonHangChiTiet, Favorites,
  //    BinhLuan của người đó đều bị xóa sạch (xem ràng buộc trong database.sql
  //    và migration_sweet.sql). Doanh thu trong Dashboard vì thế sẽ GIẢM theo.
  //    Cũng chưa chặn admin tự xóa chính tài khoản mình đang dùng.
  deleteUsers: (req, res) => {
    const { id } = req.params;
    const query = `DELETE FROM User WHERE idnguoidung = ?`;
    db.query(query, [id], (err) => {
      if (err) throw err;
      res.sendStatus(200);
    });
  },
};
