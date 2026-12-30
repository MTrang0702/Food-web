import axiosInstance from "../api/axiosConfig";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FieldError from "./Common/FieldError";
import {
  collectErrors,
  hasErrors,
  validateEmail,
  validateRequired,
} from "../utils/validate";

// ============================================================================
// AdminLogin.jsx — FORM ĐĂNG NHẬP QUẢN TRỊ
// ----------------------------------------------------------------------------
// Khác Login.jsx ở 3 điểm:
//   ① Gọi /loginAdmin (endpoint chặn role "Customer" ngay tại server)
//   ② Luôn điều hướng về /admin, không có logic "quay lại trang cũ"
//   ③ Gọi localStorage.clear() để dọn sạch phiên cũ trước khi đăng nhập
//
// ⚠️ HAI VẤN ĐỀ CỦA FILE NÀY (nên nêu trong phần hạn chế):
//
//   (a) localStorage.clear() ĐẶT NGAY TRONG THÂN COMPONENT (dòng dưới), tức là
//       chạy MỖI LẦN RENDER, và xóa SẠCH mọi khóa — kể cả "cart" và "favorites".
//       => Khách đang có giỏ hàng, vô tình bấm vào link "Đăng nhập tư cách quản
//          trị viên" ở cuối form Login là MẤT TOÀN BỘ GIỎ HÀNG.
//       Sửa: chỉ xóa các khóa xác thực (dùng clearAuth() trong utils/session.js)
//       và đặt trong useEffect thay vì thân component.
//
//   (b) Không gọi touchSession() -> lastActivity chưa được đặt sau khi đăng nhập.
//       May mắn là isIdleExpired() trả false khi chưa có mốc, nên không lỗi,
//       nhưng nên bổ sung cho nhất quán với Login.jsx.
// ============================================================================

const AdminLogin = ({ setIsLogin }) => {
  const navigate = useNavigate(); // Sử dụng useNavigate hook để truy cập vào navigate của router
  localStorage.clear(); // ⚠️ xem cảnh báo (a) ở trên — xóa cả giỏ hàng, chạy mỗi lần render
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // bật/tắt hiện mật khẩu
  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó
  const [error, setError] = useState(""); // lỗi server trả về (sai mật khẩu, không có quyền...)

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(""); // xoá lỗi cũ trước mỗi lần đăng nhập
    const newErrors = collectErrors({
      email: validateEmail(loginEmail),
      password: validateRequired(loginPassword, "Vui lòng nhập mật khẩu."),
    });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    postLogin(loginEmail.trim(), loginPassword);
  };

  const postLogin = (email, password) => {
    localStorage.clear();
    const fetchData = async () => {
      try {
        const response = await axiosInstance.post("/loginAdmin", {
          email,
          password,
        });
        const { token, Name, role } = response.data;
        console.log(role);

        localStorage.setItem("token", token);
        localStorage.setItem("Name", Name);
        localStorage.setItem("role", role);
        navigate("/admin");
      } catch (err) {
        console.error("Lỗi khi gọi API:", err);
        const data = err.response?.data; // /loginAdmin trả lỗi dạng chuỗi
        setError(
          typeof data === "string" && data
            ? data
            : "Đăng nhập thất bại, vui lòng thử lại."
        );
      }
    };

    fetchData();
  };
  return (
    <div
      className="flex justify-center items-center h-screen bg-cover bg-center"
      style={{
        backgroundImage: "url(/hinhanhquan/ha5.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="bg-[#F7F0E8] rounded-2xl shadow-2xl flex flex-col items-center w-full md:w-1/3 max-w-4xl transition duration-1000 ease-in pt-5 px-4">
        <div className="space-y-1 text-center pt-3 px-3">
          <h2 className="text-3xl font-bold text-red-800">XIN CHÀO ADMIN</h2>
          <h3 className="text-l font-semibold text-black">
            Đăng nhập để tiếp tục
          </h3>
        </div>
        <div className="inline-block border-[1px] justify-center w-20 border-orange-400 border-solid mb-6 mt-2"></div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col items-center justify-center w-full"
        >
          <input
            type="email"
            className="rounded-2xl px-2 py-1 w-4/5 md:w-full border-[1px] border-orange-300 m-1 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
            placeholder="Email"
            value={loginEmail}
            onChange={(e) => {
              setLoginEmail(e.target.value);
              setErrors({ ...errors, email: "" });
            }}
          />
          <div className="w-4/5 md:w-full px-2">
            <FieldError message={errors.email} />
          </div>
          <div className="relative w-4/5 md:w-full m-1">
            <input
              type={showPassword ? "text" : "password"}
              className="rounded-2xl px-2 py-1 w-full border-[1px] border-orange-300 pr-14 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => {
              setLoginPassword(e.target.value);
              setErrors({ ...errors, password: "" });
            }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-600 font-medium"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>
          <div className="w-4/5 md:w-full px-2">
            <FieldError message={errors.password} />
          </div>
          <button className="rounded-2xl mt-4 text-orange-600 bg-white w-4/5 md:w-full px-4 py-2 shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in">
            Đăng nhập
          </button>
          {error && (
            <p className="text-red-600 text-sm font-medium mt-3 text-center">
              {error}
            </p>
          )}
        </form>
        <p className="text-black mt-4 mb-4 text-sm">
          Đăng nhập tư cách quản trị viên
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
