// ============================================================================
// axiosConfig.js — CẦU NỐI DUY NHẤT GIỮA FRONTEND VÀ BACKEND
// ----------------------------------------------------------------------------
// MỌI component trong dự án đều import file này thay vì dùng axios/fetch trực tiếp.
// Lợi ích của việc tập trung 1 chỗ:
//   ① Đổi địa chỉ server chỉ cần sửa .env, không phải sửa 30 file
//   ② KHÔNG phải viết tay `headers: { Authorization: ... }` ở từng lời gọi —
//      interceptor tự gắn token cho mọi request
//   ③ Có sẵn chỗ để xử lý lỗi tập trung (401 hết hạn, timeout...)
//
// ⭐ INTERCEPTOR LÀ GÌ? Là "trạm kiểm soát" chen vào giữa:
//      component  →  [request interceptor]  →  server
//      component  ←  [response interceptor] ←  server
// ============================================================================

import axios from "axios";

// Địa chỉ backend. Lấy từ file Food_FE/.env (biến bắt buộc bắt đầu bằng REACT_APP_)
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

const axiosInstance = axios.create({
  baseURL: BASE_URL, // nhờ vậy component chỉ cần viết axiosInstance.get("/getProduct")
  timeout: 10000, // quá 10 giây không phản hồi thì bỏ, tránh treo giao diện vô hạn
});

// --- REQUEST INTERCEPTOR: tự động đính token vào MỌI request đi ra ---------
// Token được lưu vào localStorage lúc đăng nhập (Components/Login.jsx) và
// được backend đọc ở middleware/auth.js qua header "Authorization: Bearer ...".
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; // BẮT BUỘC phải return, nếu không request sẽ không được gửi đi
  },
  (error) => Promise.reject(error)
);

// --- RESPONSE INTERCEPTOR: hiện tại chỉ "cho đi qua", chưa xử lý gì --------
// ⚠️ ĐÂY LÀ CHỖ NÊN CẢI TIẾN (rất đáng nêu trong phần hướng phát triển):
//    Nếu bắt lỗi 401 tại đây thì có thể TỰ ĐỘNG đăng xuất + chuyển về /Login
//    một cách tập trung, thay vì để từng component tự kiểm tra
//    `error.response?.status === 401` như hiện nay (Cart.jsx, ProductComments.jsx...).
//    Ví dụ cải tiến:
//      if (error.response?.status === 401) { clearAuth(); window.location.href = "/Login"; }
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error); // đẩy lỗi về cho khối try/catch của component
  }
);

export default axiosInstance;
