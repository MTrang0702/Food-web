import axiosInstance from "../api/axiosConfig";
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { touchSession } from "../utils/session";

const LoginForm = ({ setIsLogin }) => {
  const navigate = useNavigate(); // Sử dụng useNavigate hook để truy cập vào navigate của router
  const location = useLocation();
  // Trang cần quay lại sau khi đăng nhập (vd: /cart). Mặc định về trang chủ.
  const from = location.state?.from || "/";

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // bật/tắt hiện mật khẩu
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(""); // xoá lỗi cũ trước mỗi lần đăng nhập
    postLogin(loginEmail, loginPassword);
  };

  const postLogin = (email, password) => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.post("/login", {
          email,
          password,
        });
        const { token, Name, role, idnguoidung } = response.data;
        localStorage.setItem("role", role);
        localStorage.setItem("token", token);
        localStorage.setItem("Name", Name);
        if (idnguoidung != null)
          localStorage.setItem("idnguoidung", String(idnguoidung));
        touchSession(); // bắt đầu đếm thời gian không hoạt động

        if (role === "Admin") {
          navigate("/admin");
        } else {
          navigate(from); // Khách: quay lại trang trước (vd giỏ hàng), mặc định về trang chủ
        }
      } catch (err) {
        console.error("Lỗi khi gọi API:", err);
        // Hiển thị thông báo lỗi cho người dùng (không lưu token)
        const data = err.response?.data;
        const msg =
          typeof data === "string"
            ? data
            : data?.message || "Email hoặc mật khẩu không đúng.";
        setError(msg);
      }
    };

    fetchData();
  };
  return (
    <div className="bg-[#F7F0E8] rounded-2xl shadow-2xl flex flex-col w-full md:w-1/3 items-center max-w-4xl transition duration-1000 ease-in ">
      <div className="space-y-1 text-center pt-3 px-3">
        <h2 className="text-3xl font-bold text-red-800">XIN CHÀO</h2>
        <h3 className="text-l font-semibold text-black">Đăng nhập để tiếp tục</h3>
      </div>
      <div className="inline-block border-[1px] justify-center w-20 border-orange-400 border-solid mb-6"></div>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col items-center justify-center"
      >
        <input
          type="email"
          className="rounded-2xl px-2 py-1 w-4/5 md:w-full border-[1px] border-orange-300 m-1 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
          placeholder="Email"
          value={loginEmail}
          onChange={(e) => setLoginEmail(e.target.value)}
          required
        />
        <div className="relative w-4/5 md:w-full m-1">
          <input
            type={showPassword ? "text" : "password"}
            className="rounded-2xl px-2 py-1 w-full border-[1px] border-orange-300 pr-14 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
            placeholder="Password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            required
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
        <button
          type="submit"
          className="rounded-2xl mt-4 text-orange-600 bg-white w-full px-4 py-2 shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in"
        >
          Đăng nhập
        </button>
        {error && (
          <p className="text-red-600 text-sm font-medium mt-3 text-center">
            {error}
          </p>
        )}
      </form>
      
      <Link to="/adminLogin">
        <p className="text-black mt-4 text-sm">
          Đăng nhập tư cách quản trị viên
        </p>
      </Link>
      <p
        className="text-orange-600 mb-4 text-sm font-medium cursor-pointer"
        onClick={() => setIsLogin(false)}
      >
        Đăng ký
      </p>
    </div>
  );
};

export default LoginForm;
