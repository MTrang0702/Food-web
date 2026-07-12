// session.js
// Quản lý phiên theo "idle timeout": hết hạn sau 1 giờ KHÔNG hoạt động.
// Mỗi lần người dùng thao tác sẽ gia hạn lại mốc thời gian.

const LAST_ACTIVITY_KEY = "lastActivity";
export const IDLE_LIMIT_MS = 60 * 60 * 1000; // 1 giờ không hoạt động

// Ghi nhận thời điểm hoạt động gần nhất
export const touchSession = () => {
  localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
};

// Đã quá hạn không hoạt động chưa?
export const isIdleExpired = () => {
  const last = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
  if (!last) return false; // chưa có mốc (vừa đăng nhập sẽ set) -> coi như còn hạn
  return Date.now() - last > IDLE_LIMIT_MS;
};

// Có đang đăng nhập không?
export const isLoggedIn = () => !!localStorage.getItem("token");

// Xoá toàn bộ dữ liệu đăng nhập
export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("Name");
  localStorage.removeItem("idnguoidung");
  localStorage.removeItem(LAST_ACTIVITY_KEY);
};
