// ============================================================================
// finance.jsx — CÁC HÀM ĐỊNH DẠNG HIỂN THỊ (tiền tệ, ngày, giờ)
// ============================================================================

/**
 * Định dạng số thành tiền Việt: 45000 → "45.000 ₫"
 *
 * ⭐ CƠ CHẾ: dùng toLocaleString("vi-VN") của JavaScript chuẩn — tự động thêm
 *   dấu chấm phân cách hàng nghìn và ký hiệu ₫ theo đúng quy ước Việt Nam,
 *   không phải tự viết hàm chèn dấu chấm.
 *
 * ⚠️ THAM SỐ PHẢI LÀ CHUỖI vì dòng price.replace() — số nguyên không có .replace().
 *   Đó là lý do khắp dự án đều thấy gọi kèm .toString() hoặc String():
 *       formatCurrencyVND(item.giaban.toString())
 *   Cải tiến gợi ý: đổi thành String(price).replace(...) để nhận cả 2 kiểu.
 *
 * ⚠️ `if (!price)` chặn cả giá trị 0 -> hàng miễn phí giá 0đ vẫn hiện "0 ₫",
 *   trường hợp này vô hại nhưng nên dùng `price == null` cho chính xác.
 */
export function formatCurrencyVND(price) {
  if (!price) return "0 ₫"; // Handle empty string case

  // Bóc bỏ mọi ký tự không phải chữ số / dấu chấm / dấu trừ
  // -> chấp nhận được cả chuỗi đã định dạng sẵn như "45.000 ₫"
  const number = parseFloat(price.replace(/[^\d.-]/g, ""));
  if (isNaN(number)) return "0 ₫"; // dữ liệu hỏng -> không để vỡ giao diện

  // Format number to Vietnamese currency
  return number.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
}

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const options = { day: "2-digit", month: "2-digit", year: "numeric" };
  return date.toLocaleDateString("vi-VN", options);
};

export const formatTime = (timeString) => {
  const [hour, minute] = timeString.split(":");
  return `${hour}:${minute}`;
};
