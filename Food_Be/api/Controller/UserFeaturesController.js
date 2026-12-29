// ============================================================================
// UserFeaturesController.js — 3 TÍNH NĂNG MỞ RỘNG
// ----------------------------------------------------------------------------
//   ① Yêu thích (Favorites)   ② Mã giảm giá (Voucher)   ③ Bình luận (BinhLuan)
//
// ⭐ ĐIỂM KHÁC BIỆT QUAN TRỌNG SO VỚI ProductController:
//    File này định danh người dùng bằng `req.user.idnguoidung` — tức là lấy TỪ
//    TOKEN đã được middleware xác thực, KHÔNG lấy từ req.body/req.params.
//    Đây là CÁCH LÀM ĐÚNG: client không thể giả mạo để thao tác hộ người khác.
//    (So sánh: getProfile/getOrder lấy `ten` từ client -> có lỗ hổng.)
//    Nên dùng file này làm ví dụ mẫu khi trình bày phần bảo mật.
//
// 3 bảng tương ứng được tạo trong migration_sweet.sql.
// ============================================================================

"use strict";
const db = require("../Database");

module.exports = {
  // ==========================================================================
  // ① YÊU THÍCH — GET /favorites   (requireAuth)
  // --------------------------------------------------------------------------
  // JOIN 3 bảng để trả về ĐẦY ĐỦ thông tin sản phẩm (không chỉ danh sách id),
  // nhờ vậy trang Favorites vẽ được thẻ sản phẩm mà không phải gọi thêm API.
  //   JOIN SanPham      : bắt buộc có (INNER) — sản phẩm đã bị xóa thì bỏ qua
  //   LEFT JOIN Type    : có thể NULL — vẫn hiện dù chưa gán loại
  //   ORDER BY created_at DESC : cái thích gần nhất lên đầu
  // ==========================================================================
  getFavorites: (req, res) => {
    const { idnguoidung } = req.user; // ← lấy từ TOKEN, không phải từ client

    const query = `
      SELECT sp.*, t.type_name
      FROM Favorites f
      JOIN SanPham sp ON sp.idsp = f.idsp
      LEFT JOIN Type t ON t.idType = sp.idType
      WHERE f.idnguoidung = ?
      ORDER BY f.created_at DESC`;
    db.query(query, [idnguoidung], (err, results) => {
      if (err) {
        console.error("Lỗi lấy yêu thích:", err);
        return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      }
      res.json(results);
    });
  },

  // ⭐ KỸ THUẬT HAY: INSERT IGNORE kết hợp với ràng buộc
  //    UNIQUE KEY uq_user_product (idnguoidung, idsp) trong migration_sweet.sql.
  //    Nếu người dùng bấm tim 2 lần (hoặc mạng chập chờn gửi trùng request),
  //    MySQL sẽ BỎ QUA bản ghi trùng thay vì báo lỗi -> API luôn thành công,
  //    dữ liệu không nhân đôi. Đây là thao tác "idempotent" — làm nhiều lần
  //    kết quả vẫn như làm 1 lần. Rất hợp với nút toggle ở FE.
  addFavorite: (req, res) => {
    const { idnguoidung } = req.user;
    const { idsp } = req.params;
    db.query(
      "INSERT IGNORE INTO Favorites (idnguoidung, idsp) VALUES (?, ?)",
      [idnguoidung, idsp],
      (err) => {
        if (err) {
          console.error("Lỗi thêm yêu thích:", err);
          return res.status(500).json({ error: "Không thêm được yêu thích" });
        }
        res.status(201).json({ message: "Đã thêm vào yêu thích" });
      }
    );
  },

  // Điều kiện WHERE có CẢ idnguoidung ⇒ chỉ xóa được yêu thích CỦA CHÍNH MÌNH,
  // dù có tự ý đổi idsp trên URL cũng không đụng được dữ liệu người khác.
  removeFavorite: (req, res) => {
    const { idnguoidung } = req.user;
    const { idsp } = req.params;
    db.query(
      "DELETE FROM Favorites WHERE idnguoidung = ? AND idsp = ?",
      [idnguoidung, idsp],
      (err) => {
        if (err) {
          console.error("Lỗi xóa yêu thích:", err);
          return res.status(500).json({ error: "Không xóa được yêu thích" });
        }
        res.json({ message: "Đã xóa khỏi yêu thích" });
      }
    );
  },

  // ==========================================================================
  // ② ⭐ KIỂM TRA MÃ GIẢM GIÁ — POST /voucher/validate   (KHÔNG cần đăng nhập)
  // --------------------------------------------------------------------------
  // BỐN VÒNG KIỂM TRA, thất bại ở vòng nào là dừng ngay tại đó:
  //   1. Mã có tồn tại và active = 1 chưa?         -> 404
  //   2. Đã quá hạn `hethan` chưa?                 -> 400
  //   3. Đơn hàng có đạt `dontoithieu` không?      -> 400 (kèm số tiền tối thiểu)
  //   4. Tính tiền giảm và trần giảm tối đa
  //
  // CÔNG THỨC TÍNH GIẢM GIÁ:
  //     giam = round(tongtien × phantram / 100)
  //     nếu giamtoida > 0  ->  giam = min(giam, giamtoida)   ← chặn trần
  //     tongtienSauGiam = max(0, tongtien − giam)            ← không cho âm
  //   Ví dụ mã NGOT20 (20%, trần 60.000đ, đơn tối thiểu 150.000đ):
  //     đơn 200.000 -> 20% = 40.000  -> giảm 40.000  (chưa chạm trần)
  //     đơn 500.000 -> 20% = 100.000 -> giảm 60.000  (bị chặn bởi trần)
  //
  // toUpperCase() + trim(): người dùng gõ "sweet10 " vẫn khớp mã "SWEET10".
  //
  // ⚠️ HAI HẠN CHẾ CẦN NÊU:
  //   (a) API này CHỈ TÍNH TOÁN, không ghi nhận đã dùng -> 1 mã dùng vô hạn lần,
  //       không có giới hạn lượt/người. Cần thêm bảng VoucherSuDung.
  //   (b) Kết quả giảm giá chỉ được FE dùng để hiển thị; khi đặt hàng, FE gửi
  //       `tongtien: thanhtien` và server TIN LUÔN, không xác thực lại voucher.
  //       => Người dùng có thể sửa request để giảm giá tùy ý.
  //       Cách sửa: gửi kèm mã voucher trong POST /order và để server tự tính lại.
  // ==========================================================================
  validateVoucher: (req, res) => {
    const { code, tongtien } = req.body;
    if (!code) return res.status(400).json({ error: "Thiếu mã giảm giá" });

    db.query(
      "SELECT * FROM Voucher WHERE code = ? AND active = 1",
      [String(code).trim().toUpperCase()],
      (err, results) => {
        if (err) {
          console.error("Lỗi voucher:", err);
          return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
        }
        if (results.length === 0) {
          return res
            .status(404)
            .json({ error: "Mã giảm giá không tồn tại hoặc đã bị khóa" });
        }

        const v = results[0];
        if (v.hethan && new Date(v.hethan) < new Date()) {
          return res.status(400).json({ error: "Mã giảm giá đã hết hạn" });
        }
        const total = Number(tongtien) || 0;
        if (total < Number(v.dontoithieu)) {
          return res.status(400).json({
            error: `Đơn hàng tối thiểu ${Number(v.dontoithieu).toLocaleString(
              "vi-VN"
            )}đ mới dùng được mã này`,
          });
        }

        // Vòng 4: tính tiền giảm theo phần trăm, rồi chặn trần nếu có quy định
        let giam = Math.round((total * v.phantram) / 100);
        if (Number(v.giamtoida) > 0) {
          // giamtoida = 0 nghĩa là "không giới hạn" (xem chú thích trong migration_sweet.sql)
          giam = Math.min(giam, Number(v.giamtoida));
        }

        res.json({
          code: v.code,
          mota: v.mota,
          phantram: v.phantram,
          giam,
          tongtienSauGiam: Math.max(0, total - giam),
        });
      }
    );
  },

  // ==========================================================================
  // ③ BÌNH LUẬN & ĐÁNH GIÁ SAO — /comments
  // --------------------------------------------------------------------------
  // getComments (công khai): SELECT liệt kê CỘT TƯỜNG MINH thay vì SELECT *
  //   -> thói quen tốt: chỉ trả đúng dữ liệu cần, không lộ cột thừa.
  // Điểm trung bình sao KHÔNG tính ở server mà tính ở FE
  //   (Components/Product/ProductComments.jsx dùng reduce rồi làm tròn 1 chữ số).
  // ==========================================================================
  getComments: (req, res) => {
    const { idsp } = req.params;
    const query = `
      SELECT idbinhluan, idsp, idnguoidung, tennguoidung, noidung, sao, created_at
      FROM BinhLuan
      WHERE idsp = ?
      ORDER BY created_at DESC`;
    db.query(query, [idsp], (err, results) => {
      if (err) {
        console.error("Lỗi lấy bình luận:", err);
        return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      }
      res.json(results);
    });
  },

  // --------------------------------------------------------------------------
  // addComment — POST /comments/:idsp   (requireAuth)
  // Tên người bình luận LẤY TỪ TOKEN (req.user.ten) nên không thể mạo danh
  // người khác bằng cách sửa request.
  //
  // ⭐ KỸ THUẬT KẸP GIÁ TRỊ (clamp) cho số sao:
  //     Math.min(5, Math.max(1, Number(sao) || 5))
  //   Đọc từ trong ra ngoài:
  //     Number(sao) || 5  -> không phải số / bằng 0 / undefined  => mặc định 5
  //     Math.max(1, x)    -> ép sàn: 0 hay -3 đều thành 1
  //     Math.min(5, x)    -> ép trần: 99 thành 5
  //   Nhờ vậy cột `sao` luôn nằm trong [1..5] dù client gửi gì đi nữa.
  //
  // Response trả về NGUYÊN object bình luận vừa tạo (kèm insertId) để FE chèn
  // thẳng vào đầu danh sách mà không phải gọi lại API — xem ProductComments.jsx:
  //     setComments((prev) => [res.data, ...prev])
  //
  // ⚠️ Chưa kiểm tra người dùng đã thực sự MUA món này chưa -> ai cũng đánh giá
  //    được, và đánh giá được nhiều lần cho cùng 1 sản phẩm.
  // --------------------------------------------------------------------------
  addComment: (req, res) => {
    const { idsp } = req.params;
    const { idnguoidung, ten } = req.user;
    const { noidung, sao } = req.body;

    if (!noidung || !noidung.trim()) {
      return res.status(400).json({ error: "Nội dung bình luận không được để trống" });
    }
    // Kẹp số sao về khoảng hợp lệ 1–5 (xem giải thích ở trên)
    const rating = Math.min(5, Math.max(1, Number(sao) || 5));

    db.query(
      "INSERT INTO BinhLuan (idsp, idnguoidung, tennguoidung, noidung, sao) VALUES (?, ?, ?, ?, ?)",
      [idsp, idnguoidung, ten || "Khách", noidung.trim(), rating],
      (err, result) => {
        if (err) {
          console.error("Lỗi thêm bình luận:", err);
          return res.status(500).json({ error: "Không gửi được bình luận" });
        }
        res.status(201).json({
          idbinhluan: result.insertId,
          idsp: Number(idsp),
          idnguoidung,
          tennguoidung: ten || "Khách",
          noidung: noidung.trim(),
          sao: rating,
          created_at: new Date().toISOString(),
        });
      }
    );
  },

  // --------------------------------------------------------------------------
  // deleteComment — DELETE /comment/:idbinhluan   (requireAuth)
  // ⭐ VÍ DỤ MẪU VỀ PHÂN QUYỀN THEO QUYỀN SỞ HỮU (ownership-based authorization):
  //
  //   Admin    -> DELETE ... WHERE idbinhluan = ?                  (xóa được hết)
  //   Customer -> DELETE ... WHERE idbinhluan = ? AND idnguoidung = ?
  //
  //   Với Customer, điều kiện idnguoidung được ghép THẲNG vào câu SQL. Nếu cố
  //   xóa bình luận người khác thì UPDATE khớp 0 dòng -> affectedRows === 0
  //   -> trả 403 Forbidden. Cách này gộp "kiểm tra quyền" và "thực thi" vào
  //   MỘT truy vấn duy nhất, tránh được lỗi race condition so với cách
  //   "SELECT kiểm tra chủ sở hữu rồi mới DELETE" (2 truy vấn).
  // --------------------------------------------------------------------------
  deleteComment: (req, res) => {
    const { idbinhluan } = req.params;
    const { idnguoidung, role } = req.user;
    // User chỉ xóa được bình luận của chính mình; Admin xóa được tất cả
    const sql =
      role === "Admin"
        ? "DELETE FROM BinhLuan WHERE idbinhluan = ?"
        : "DELETE FROM BinhLuan WHERE idbinhluan = ? AND idnguoidung = ?";
    const params = role === "Admin" ? [idbinhluan] : [idbinhluan, idnguoidung];

    db.query(sql, params, (err, result) => {
      if (err) {
        console.error("Lỗi xóa bình luận:", err);
        return res.status(500).json({ error: "Không xóa được bình luận" });
      }
      // 0 dòng bị xóa = bình luận không tồn tại HOẶC không thuộc về người này
      if (result.affectedRows === 0) {
        return res
          .status(403)
          .json({ error: "Bạn không có quyền xóa bình luận này" });
      }
      res.json({ message: "Đã xóa bình luận" });
    });
  },
};
