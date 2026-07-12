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
    const forceLogout = () => {
      const role = localStorage.getItem("role");
      clearAuth();
      const target = role && role !== "Customer" ? "/adminLogin" : "/Login";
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
