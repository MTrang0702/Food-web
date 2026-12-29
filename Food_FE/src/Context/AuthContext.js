// ============================================================================
// AuthContext.js — TRẠNG THÁI ĐĂNG NHẬP (⚠️ CÓ MÂU THUẪN THIẾT KẾ CẦN NÊU RÕ)
// ----------------------------------------------------------------------------
// ⚠️ ĐÂY LÀ ĐIỂM CẦN CHUẨN BỊ KỸ NHẤT KHI BỊ HỎI VỀ KIẾN TRÚC FRONTEND:
//
//   Dự án đang có HAI "nguồn sự thật" (source of truth) song song cho việc
//   "người dùng đã đăng nhập hay chưa", và chúng KHÔNG đồng bộ với nhau:
//
//     ┌─ NGUỒN 1: localStorage ("token", "role", "Name", "idnguoidung")
//     │    Được dùng ở ~95% dự án: axiosConfig, RequireAuth, ProtectedRoute,
//     │    Navbar, Cart, Profile, Orders, ProductComments, mọi trang Admin.
//     │    Login.jsx ghi trực tiếp vào đây và KHÔNG hề gọi login() của context này.
//     │
//     └─ NGUỒN 2: state `user` trong AuthContext (file này)
//          Chỉ có ĐÚNG 1 nơi dùng: Pages/Favorites/Favorites.jsx
//              const { user } = useAuth();  if (!user) navigate("/Login")
//
//   HỆ QUẢ THỰC TẾ (một lỗi có thật, dễ bị demo trúng):
//     Vì không ai gọi login() nên `user` LUÔN BẰNG null, kể cả khi đã đăng nhập.
//     -> Ở trang Yêu thích, bấm "Thêm vào giỏ" sẽ luôn bị đá về /Login,
//        dù người dùng đang đăng nhập bình thường.
//
//   HAI HƯỚNG SỬA (nêu ra sẽ ghi điểm):
//     (A) Bỏ hẳn AuthContext, đổi Favorites.jsx sang kiểm tra localStorage
//         cho thống nhất với phần còn lại — sửa nhanh, ít rủi ro.
//     (B) Làm ngược lại: khởi tạo `user` từ localStorage lúc mở app, cho
//         Login.jsx gọi login(), Navbar gọi logout() — kiến trúc chuẩn hơn,
//         nhưng phải sửa nhiều file.
// ============================================================================

// AuthContext.js
import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // ⚠️ Khởi tạo null và KHÔNG đọc localStorage -> F5 là mất trạng thái.
  //    Cách sửa (hướng B): useState(() => localStorage.getItem("Name") ? {...} : null)
  const [user, setUser] = useState(null);

  // ⚠️ Hàm này KHÔNG ĐƯỢC GỌI Ở BẤT KỲ ĐÂU trong dự án (dead code).
  //    Components/Login.jsx ghi thẳng localStorage rồi navigate luôn.
  const login = (userData) => {
    console.log(userData);
    setUser(userData);
  };

  // ⚠️ Tương tự: Navbar.jsx tự xóa localStorage chứ không gọi logout() này.
  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
