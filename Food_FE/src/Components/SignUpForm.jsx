import axiosInstance from "../api/axiosConfig";
import React, { useState } from "react";
import FieldError from "./Common/FieldError";
import {
  collectErrors,
  hasErrors,
  validateEmail,
  validatePassword,
  validateRequired,
} from "../utils/validate";

// ============================================================================
// SignUpForm.jsx — FORM ĐĂNG KÝ TÀI KHOẢN
// ----------------------------------------------------------------------------
// LUỒNG: kiểm tra rỗng → kiểm tra quy tắc mật khẩu → POST /register
//        → xóa trắng các ô → setIsLogin(true) để lật về form Đăng nhập
//
// ⭐ VALIDATE MẬT KHẨU 2 TẦNG (câu hỏi kinh điển khi bảo vệ: "sao phải kiểm 2 lần?"):
//     TẦNG FE (ngay dưới đây)  : báo lỗi TỨC THÌ, không tốn 1 vòng gọi mạng → UX tốt
//     TẦNG BE (isValidPassword trong ProductController) : CHỐT CHẶN THẬT,
//              vì người dùng có thể tắt JS hoặc gọi API bằng Postman
//   Quy tắc phải GIỐNG HỆT nhau ở cả 2 nơi: ≥ 8 ký tự, có ít nhất 1 chữ và 1 số.
//   (Phía FE quy tắc nằm ở utils/validate.js, dùng chung với Profile và UserForm.)
//
// ⭐ CƠ CHẾ LẬT FORM: LoginPage.jsx giữ state `isLogin`, truyền hàm setIsLogin
//    xuống cả 2 component con để chúng gọi ngược lên đổi form. Đây là mẫu
//    "lifting state up" — nâng state lên component cha chung.
//
// ⚠️ role: "Customer" được gửi từ CLIENT. Backend nhận nguyên xi, nên gọi API
//    trực tiếp với role:"Admin" là tự tạo được tài khoản quản trị
//    (xem cảnh báo trong ProductController.register).
// ============================================================================

const SignUpForm = ({ setIsLogin }) => {
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // bật/tắt hiện mật khẩu
  const [error, setError] = useState(""); // lỗi server trả về (VD: email đã được sử dụng)
  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó
  // const [registerAvatar, setRegisterAvatar] = useState(null); // Updated to hold file object

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(""); // xoá lỗi cũ trước mỗi lần đăng ký

    const newErrors = collectErrors({
      name: validateRequired(registerName, "Vui lòng nhập tên."),
      email: validateEmail(registerEmail),
      password: validatePassword(registerPassword),
    });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    try {
      const response = await axiosInstance.post("/register", {
        ten: registerName.trim(),
        email: registerEmail.trim(),
        password: registerPassword.trim(),
        role: "Customer",
      });

      console.log("Đăng ký thành công:", response.data);

      // Reset các ô nhập sau khi đăng ký thành công
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");

      setIsLogin(true); // Chuyển đến trang đăng nhập sau khi đăng ký thành công
    } catch (error) {
      console.error("Lỗi khi đăng ký:", error.response?.data);
      const data = error.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.message || "Đăng ký thất bại, vui lòng thử lại.";
      setError(msg);
    }
  };

  return (
    <div className="bg-[#F7F0E8] rounded-2xl shadow-2xl flex flex-col w-full md:w-1/3 items-center max-w-4xl transition duration-1000 ease-in">
      <div className="space-y-1 text-center pt-3 px-3">
        <h2 className="text-3xl font-bold text-red-800">XIN CHÀO</h2>
        <h3 className="text-l font-semibold text-black">Tạo tài khoản để bắt đầu</h3>
      </div>
      <div className="inline-block border-[1px] justify-center w-20 border-orange-400 border-solid mb-6"></div>

      <form onSubmit={handleRegisterSubmit} noValidate className="w-full px-4">
        {/* Inputs */}
        <input
          type="text"
          className="rounded-2xl px-3 py-2 w-full border-[1px] border-orange-300 my-2 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
          placeholder="Name"
          value={registerName}
          onChange={(e) => {
            setRegisterName(e.target.value);
            setErrors({ ...errors, name: "" });
          }}
        />
        <FieldError message={errors.name} />
        <input
          type="email"
          className="rounded-2xl px-3 py-2 w-full border-[1px] border-orange-300 my-2 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
          placeholder="Email"
          value={registerEmail}
          onChange={(e) => {
            setRegisterEmail(e.target.value);
            setErrors({ ...errors, email: "" });
          }}
        />
        <FieldError message={errors.email} />
        <div className="relative w-full my-2">
          <input
            type={showPassword ? "text" : "password"}
            className="rounded-2xl px-3 py-2 w-full border-[1px] border-orange-300 pr-14 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
            placeholder="Password"
            value={registerPassword}
            onChange={(e) => {
            setRegisterPassword(e.target.value);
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
        <FieldError message={errors.password} />
        {/* <input
          type="file" // Change input type to file
          accept=".jpg,.jpeg,.png" // Specify accepted file types if needed
          className="rounded-2xl px-3 py-2 w-full border-[1px] border-blue-400 my-2 focus:shadow-md focus:border-pink-400 focus:outline-none focus:ring-0"
          onChange={handleAvatarChange} // Handle file change event
          required
        /> */}
        <button
          type="submit"
          className="rounded-2xl mt-4 text-orange-600 bg-white w-full px-4 py-2 shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in"
        >
          Đăng ký ngay
        </button>
        {error && (
          <p className="text-red-600 text-sm font-medium mt-3 text-center">
            {error}
          </p>
        )}
      </form>

      <p className="text-black mt-4 text-sm">Đã có tài khoản?</p>
      <p
        className="text-orange-600 mb-4 text-sm font-medium cursor-pointer"
        onClick={() => setIsLogin(true)}
      >
        Đăng nhập
      </p>
    </div>
  );
};

export default SignUpForm;
