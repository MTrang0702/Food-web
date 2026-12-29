// ============================================================================
// RequireAuth.js — BẢO VỆ ROUTE CẦN ĐĂNG NHẬP (mọi vai trò)
// ----------------------------------------------------------------------------
// Chỉ đang được dùng cho ĐÚNG 1 route: /profile (xem routes.js).
//
// HAI ĐIỀU KIỆN KIỂM TRA, theo thứ tự:
//   ① Không có token         -> chuyển /Login
//   ② Có token nhưng đã quá 1 giờ không hoạt động -> xóa phiên + chuyển /Login
//
// ⭐ ĐIỂM KHÁC BIỆT SO VỚI useIdleTimeout (hook chạy nền ở App.js):
//     - useIdleTimeout : kiểm tra ĐỊNH KỲ mỗi 30 giây trên toàn app
//     - RequireAuth    : kiểm tra NGAY TẠI THỜI ĐIỂM vào trang nhạy cảm
//   Hai lớp bổ trợ nhau: hook bắt trường hợp đang mở tab quá lâu,
//   RequireAuth bắt trường hợp vừa điều hướng tới trang cần bảo vệ.
//
// ⚠️ clearAuth() được gọi TRONG lúc render — đây là "side effect khi render",
//    về nguyên tắc React nên đặt trong useEffect. Ở đây vẫn chạy đúng vì ngay
//    sau đó component bị thay thế bởi <Navigate>, nhưng không phải cách chuẩn.
// ============================================================================

// RequireAuth.js
// Bảo vệ route cần đăng nhập (mọi role) – chưa đăng nhập hoặc phiên hết hạn
// do không hoạt động thì chuyển về trang /Login.
import React from "react";
import { Navigate } from "react-router-dom";
import { isIdleExpired, clearAuth } from "../utils/session";

const RequireAuth = ({ children }) => {
  const token = localStorage.getItem("token");

  // Chưa đăng nhập (không có token) → chuyển về trang đăng nhập
  if (!token) {
    return <Navigate to="/Login" replace />;
  }

  // Đã đăng nhập nhưng quá hạn không hoạt động → xoá phiên & về trang đăng nhập
  if (isIdleExpired()) {
    clearAuth();
    return <Navigate to="/Login" replace />;
  }

  return children;
};

export default RequireAuth;
