// ProtectedRoute.js
// Bảo vệ các route Admin – chỉ cho phép role != "Customer"
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ element }) => {
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  // Nếu chưa đăng nhập hoặc là Customer → về trang chủ
  if (!token || role === "Customer" || !role) {
    return <Navigate to="/adminLogin" replace />;
  }

  // Nếu truyền element cụ thể (AdminLayout) thì render nó, kèm Outlet bên trong
  return element || <Outlet />;
};

export default ProtectedRoute;
