import axiosInstance from "../api/axiosConfig";
import React, { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { touchSession } from "../utils/session";
import FieldError from "./Common/FieldError";
import {
  collectErrors,
  hasErrors,
  validateEmail,
  validateRequired,
} from "../utils/validate";

// ============================================================================
// Login.jsx — FORM ĐĂNG NHẬP KHÁCH HÀNG
// ----------------------------------------------------------------------------
// ⭐ HAI LOGIC ĐÁNG NÊU KHI BÁO CÁO:
//
//   ① "QUAY LẠI TRANG CŨ SAU KHI ĐĂNG NHẬP" (redirect-after-login)
//      Kịch bản: khách đang ở /cart, bấm "Xác nhận đơn hàng" nhưng chưa đăng nhập.
//        Cart.jsx  : navigate("/Login", { state: { from: "/cart" } })
//        Login.jsx : đọc location.state.from  →  đăng nhập xong quay về /cart
//      Nếu vào thẳng /Login thì state rỗng, mặc định về trang chủ "/".
//      Đây là chi tiết UX nhỏ nhưng thể hiện sự chỉn chu của luồng mua hàng.
//
//   ② PHÂN LUỒNG THEO VAI TRÒ: role === "Admin" thì đá thẳng vào /admin,
//      Customer thì quay về `from`.
//
// LƯU 4 KHÓA VÀO localStorage sau khi đăng nhập thành công:
//   token       -> axiosConfig tự đính vào mọi request
//   role        -> ProtectedRoute dùng để chặn/cho vào trang admin
//   Name        -> dùng làm khóa tra cứu ở /getProfile, /order/:name (xem cảnh
//                  báo trong ProductController về việc định danh bằng tên)
//   idnguoidung -> ProductComments dùng để biết bình luận nào là của mình
// ============================================================================

const LoginForm = ({ setIsLogin }) => {
  const navigate = useNavigate(); // Sử dụng useNavigate hook để truy cập vào navigate của router
  const location = useLocation();
  // ⭐ Logic ①: đọc trang cần quay lại. `?.` tránh lỗi khi state = null.
  // Trang cần quay lại sau khi đăng nhập (vd: /cart). Mặc định về trang chủ.
  const from = location.state?.from || "/";

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // bật/tắt hiện mật khẩu
  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó
  const [error, setError] = useState("");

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
    const fetchData = async () => {
      try {
        const response = await axiosInstance.post("/login", {
          email,
          password,
        });
        // Bóc 4 giá trị backend trả về (xem ProductController.Login)
        const { token, Name, role, idnguoidung } = response.data;
        localStorage.setItem("role", role);
        localStorage.setItem("token", token);
        localStorage.setItem("Name", Name);
        // Dùng != null (2 dấu =) để bắt cả null lẫn undefined trong 1 phép so sánh
        if (idnguoidung != null)
          localStorage.setItem("idnguoidung", String(idnguoidung));
        touchSession(); // đóng mốc thời gian: bắt đầu đếm 1 giờ idle-timeout

        // ⭐ Logic ②: phân luồng theo vai trò
        if (role === "Admin") {
          navigate("/admin");
        } else {
          navigate(from); // Khách: quay lại trang trước (vd giỏ hàng), mặc định về trang chủ
        }
      } catch (err) {
        console.error("Lỗi khi gọi API:", err);
        // ⭐ XỬ LÝ LỖI THÔNG MINH: backend trả lỗi ở 2 ĐỊNH DẠNG KHÁC NHAU —
        //   res.send("Mật khẩu không hợp lệ.")        -> data là CHUỖI
        //   res.json({ message: "..." })              -> data là OBJECT
        // Đoạn typeof này xử lý được cả hai, nếu không sẽ hiện "[object Object]".
        // Quan trọng: KHÔNG lưu token khi thất bại -> người dùng vẫn ở trạng thái chưa đăng nhập.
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
        noValidate
        className="flex flex-col items-center justify-center"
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
