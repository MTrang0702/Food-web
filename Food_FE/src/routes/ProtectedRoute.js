// ============================================================================
// ProtectedRoute.js — CỔNG BẢO VỆ KHU VỰC QUẢN TRỊ (phía giao diện)
// ----------------------------------------------------------------------------
// ⚠️ ĐIỀU QUAN TRỌNG NHẤT PHẢI HIỂU VÀ NÓI ĐƯỢC KHI BẢO VỆ ĐỒ ÁN:
//
//   File này CHỈ LÀ "TẤM RÈM CHE GIAO DIỆN", KHÔNG PHẢI BẢO MẬT THẬT.
//   Nó đọc localStorage — thứ mà người dùng có thể tự sửa trong DevTools:
//       localStorage.setItem("role", "Admin")
//       localStorage.setItem("token", "gì cũng được")
//   Làm vậy là VÀO ĐƯỢC giao diện /admin.
//
//   NHƯNG DỮ LIỆU VẪN AN TOÀN, vì mọi API quản trị đều bị requireAdmin ở
//   backend chặn lại (middleware/auth.js kiểm tra CHỮ KÝ token, không thể giả).
//   Kẻ tấn công chỉ thấy các bảng RỖNG kèm lỗi 401/403.
//
//   => NGUYÊN TẮC: Frontend bảo vệ TRẢI NGHIỆM, Backend bảo vệ DỮ LIỆU.
//      Phải có ĐỦ CẢ HAI TẦNG. Đây là câu trả lời chuẩn cho câu hỏi
//      "Nếu em sửa localStorage thì có vào được trang admin không?"
//
// So sánh với RequireAuth.js: file kia dành cho MỌI vai trò và có kiểm tra
// thêm idle-timeout; file này chỉ chặn theo vai trò.
// ============================================================================

// ProtectedRoute.js
// Bảo vệ các route Admin – chỉ cho phép role != "Customer"
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ element }) => {
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  // Ba trường hợp bị chặn: chưa có token / là khách hàng / không có role
  // Navigate với `replace` = THAY THẾ mục lịch sử hiện tại, để bấm nút Back
  // không quay ngược lại trang admin (tránh vòng lặp điều hướng).
  // Nếu chưa đăng nhập hoặc là Customer → về trang chủ
  if (!token || role === "Customer" || !role) {
    return <Navigate to="/adminLogin" replace />;
  }

  // Hỗ trợ 2 kiểu dùng:
  //   <ProtectedRoute element={<AdminLayout/>} />  -> render AdminLayout
  //   <ProtectedRoute />                            -> render <Outlet/> (route con)
  // Nếu truyền element cụ thể (AdminLayout) thì render nó, kèm Outlet bên trong
  return element || <Outlet />;
};

export default ProtectedRoute;
