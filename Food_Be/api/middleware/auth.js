// ============================================================================
// middleware/auth.js — TẦNG BẢO VỆ (Authentication & Authorization)
// ----------------------------------------------------------------------------
// Đây là "người gác cổng" đứng TRƯỚC controller. Cơ chế:
//
//   Client (React) --- Authorization: Bearer <token> ---> requireAuth
//        |                                                    |
//        |                                     jwt.verify(token, JWT_SECRET)
//        |                                                    |
//        |                              hợp lệ -> req.user = payload -> next()
//        |                              sai/hết hạn -> 401 (chặn, KHÔNG vào controller)
//
// Phân biệt 2 khái niệm (thường bị hỏi khi bảo vệ):
//   - Authentication (xác thực) = requireAuth  -> "bạn là ai?"      -> lỗi 401
//   - Authorization (phân quyền) = requireAdmin -> "bạn được làm gì?" -> lỗi 403
//
// Token được ký lúc đăng nhập trong ProductController.Login / AdminController.LoginAdmin
// với payload = { idnguoidung, role, ten }. Nhờ vậy controller phía sau đọc
// req.user.idnguoidung mà KHÔNG cần tin tưởng dữ liệu client gửi lên.
// ============================================================================

"use strict";
const jwt = require("jsonwebtoken");

// --- requireAuth: yêu cầu ĐÃ ĐĂNG NHẬP (bất kể vai trò) ---
// Sau khi chạy xong sẽ gắn req.user = { idnguoidung, role, ten }
const requireAuth = (req, res, next) => {
  // Header chuẩn có dạng:  Authorization: Bearer eyJhbGciOi...
  const header = req.headers.authorization || "";
  // Cắt bỏ 7 ký tự "Bearer " để lấy phần token thuần
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  // Không gửi token -> 401 Unauthorized
  if (!token) {
    return res.status(401).json({ error: "Bạn cần đăng nhập." });
  }

  // Giải mã + kiểm tra chữ ký và hạn dùng (exp) của token
  jwt.verify(
    token,
    process.env.JWT_SECRET || "your_jwt_secret",
    (err, decoded) => {
      if (err) {
        // err xảy ra khi: token bị sửa, sai JWT_SECRET, hoặc quá hạn 7 ngày (expiresIn)
        return res
          .status(401)
          .json({ error: "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại." });
      }
      // decoded chính là payload đã ký lúc đăng nhập -> nguồn thông tin ĐÁNG TIN
      req.user = decoded;
      next(); // Cho phép đi tiếp tới controller
    }
  );
};

// --- requireAdmin: yêu cầu ĐÃ ĐĂNG NHẬP **VÀ** vai trò là Admin ---
// Kỹ thuật ở đây: gọi lại requireAuth và truyền một hàm "next giả".
// Nếu requireAuth xác thực thành công, nó gọi hàm này -> ta kiểm tra tiếp role.
const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    // Đã đăng nhập nhưng chỉ là Customer -> 403 Forbidden (khác 401!)
    if (req.user.role !== "Admin") {
      return res
        .status(403)
        .json({ error: "Bạn không có quyền thực hiện thao tác này." });
    }
    next();
  });
};

module.exports = { requireAuth, requireAdmin };
