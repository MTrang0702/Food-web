// ============================================================================
// session.js — QUẢN LÝ PHIÊN ĐĂNG NHẬP THEO "IDLE TIMEOUT"
// ----------------------------------------------------------------------------
// ⭐ HAI TẦNG HẾT HẠN SONG SONG — cần phân biệt rõ khi báo cáo:
//
//   TẦNG 1 (Backend, cứng): JWT ký với expiresIn "7 ngày".
//                           Quá 7 ngày, token vô hiệu dù có hoạt động hay không.
//   TẦNG 2 (Frontend, mềm): 1 GIỜ KHÔNG THAO TÁC là tự đăng xuất.
//                           Cứ thao tác là gia hạn lại từ đầu.
//
//   Tầng 2 mới là thứ người dùng cảm nhận hằng ngày (giống ngân hàng điện tử):
//   rời máy đi ăn trưa quay lại thì phải đăng nhập lại → an toàn hơn.
//
// ⚠️ HẠN CHẾ: đây là cơ chế phía CLIENT nên chỉ có tính "kỷ luật giao diện".
//    Ai đó copy token trong localStorage vẫn gọi API được suốt 7 ngày.
//    Muốn chặn thật phải để server quản lý phiên (blacklist / refresh token).
//
// CƠ CHẾ LƯU TRỮ: dùng localStorage với 5 khóa —
//    token · role · Name · idnguoidung · lastActivity
// ============================================================================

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
// Trả về true khi: (thời điểm hiện tại − lần thao tác cuối) > 1 giờ
export const isIdleExpired = () => {
  const last = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
  // Chưa có mốc nào -> coi như CÒN HẠN (chọn "khoan dung" thay vì đá người dùng ra)
  if (!last) return false; // chưa có mốc (vừa đăng nhập sẽ set) -> coi như còn hạn
  return Date.now() - last > IDLE_LIMIT_MS;
};

// Có đang đăng nhập không?
export const isLoggedIn = () => !!localStorage.getItem("token");

// Xoá toàn bộ dữ liệu đăng nhập.
// LƯU Ý: KHÔNG xóa "cart" và "favorites" -> giỏ hàng của khách vẫn giữ nguyên
// sau khi đăng xuất, đăng nhập lại là mua tiếp được. Đây là chủ ý thiết kế.
export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("Name");
  localStorage.removeItem("idnguoidung");
  localStorage.removeItem(LAST_ACTIVITY_KEY);
};
