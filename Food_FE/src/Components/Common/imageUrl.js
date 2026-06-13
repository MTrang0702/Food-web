const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Trả về URL ảnh sản phẩm:
 * - hinhanh là URL đầy đủ (http...) → dùng trực tiếp (ảnh CDN)
 * - ngược lại → ảnh upload qua admin, phục vụ từ backend /assets
 */
export function productImageUrl(hinhanh) {
  if (!hinhanh) return "/highlandWhiteLogo.png";
  if (/^https?:\/\//i.test(hinhanh)) return hinhanh;
  return `${BASE_URL}/assets/${hinhanh.replace(/^\//, "")}`;
}

export default productImageUrl;
