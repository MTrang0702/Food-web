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
