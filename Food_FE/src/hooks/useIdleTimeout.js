// ============================================================================
// useIdleTimeout.js — CUSTOM HOOK: TỰ ĐĂNG XUẤT KHI KHÔNG HOẠT ĐỘNG
// ----------------------------------------------------------------------------
// Được gọi DUY NHẤT MỘT LẦN ở App.js, tức là chạy cho toàn bộ ứng dụng.
//
// BA CƠ CHẾ CHẠY SONG SONG:
//   ① Kiểm tra NGAY khi mở app  -> bắt trường hợp đóng trình duyệt qua đêm
//   ② Lắng nghe 5 sự kiện thao tác -> gia hạn phiên (có throttle 10 giây)
//   ③ setInterval mỗi 30 giây    -> bắt trường hợp mở tab mà không đụng vào
//
// ⭐ KỸ THUẬT THROTTLE (điểm đáng nêu khi báo cáo):
//   Sự kiện "mousemove" bắn ra hàng TRĂM lần mỗi giây. Nếu mỗi lần đều ghi
//   localStorage thì rất tốn tài nguyên và gây giật giao diện. Biến `lastWrite`
//   chặn lại: tối đa 1 lần ghi / 10 giây. Vẫn đủ chính xác vì ngưỡng là 1 GIỜ.
//
// ⭐ CLEANUP FUNCTION (phần `return () => {...}` cuối useEffect):
//   Gỡ listener + clearInterval khi component unmount. Nếu thiếu -> memory leak
//   và interval chạy chồng chất. Đây là kiến thức React hay bị hỏi.
// ============================================================================

// useIdleTimeout.js
// Tự đăng xuất khi người dùng không hoạt động quá IDLE_LIMIT_MS (1 giờ).
import { useEffect } from "react";
import {
  touchSession,
  isIdleExpired,
  isLoggedIn,
  clearAuth,
} from "../utils/session";

export default function useIdleTimeout() {
  useEffect(() => {
    // Đăng xuất cưỡng bức: xóa phiên rồi đưa về ĐÚNG cổng đăng nhập theo vai trò
    const forceLogout = () => {
      const role = localStorage.getItem("role"); // đọc role TRƯỚC khi clearAuth xóa nó
      clearAuth();
      // Admin quay về /adminLogin, khách quay về /Login
      const target = role && role !== "Customer" ? "/adminLogin" : "/Login";
      // Nếu đang ĐỨNG SẴN ở trang đăng nhập thì không alert + không chuyển trang nữa
      // (tránh cảnh báo lặp vô hạn mỗi 30 giây)
      if (window.location.pathname.toLowerCase() !== target.toLowerCase()) {
        alert(
          "Phiên đăng nhập đã hết hạn do không hoạt động. Vui lòng đăng nhập lại."
        );
        window.location.href = target;
      }
    };

    // 1) Kiểm tra ngay khi mở app (quay lại sau thời gian dài không dùng)
    if (isLoggedIn() && isIdleExpired()) {
      forceLogout();
      return;
    }

    // 2) Ghi nhận hoạt động (throttle: tối đa 1 lần / 10 giây để đỡ ghi liên tục)
    let lastWrite = 0;
    const onActivity = () => {
      if (!isLoggedIn()) return;
      const now = Date.now();
      if (now - lastWrite > 10000) {
        touchSession();
        lastWrite = now;
      }
    };
    const events = ["click", "keydown", "scroll", "mousemove", "touchstart"];
    events.forEach((e) =>
      window.addEventListener(e, onActivity, { passive: true })
    );

    // 3) Định kỳ kiểm tra idle (mỗi 30 giây)
    const interval = setInterval(() => {
      if (isLoggedIn() && isIdleExpired()) forceLogout();
    }, 30 * 1000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      clearInterval(interval);
    };
  }, []);
}
