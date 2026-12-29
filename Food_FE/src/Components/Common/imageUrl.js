// ============================================================================
// imageUrl.js — ⭐ CHUẨN HÓA ĐƯỜNG DẪN ẢNH (giải quyết bài toán 2 NGUỒN ẢNH)
// ----------------------------------------------------------------------------
// VÌ SAO CẦN FILE NÀY? Cột `hinhanh` trong bảng SanPham chứa 2 KIỂU GIÁ TRỊ
// hoàn toàn khác nhau, do lịch sử dữ liệu của dự án:
//
//   KIỂU 1 — URL đầy đủ (ảnh CDN Highlands), nạp bởi migration_sweet.sql:
//       "https://www.highlandscoffee.com.vn/.../270_crop_TSV_CU_NANG.jpg"
//       → dùng THẲNG, không ghép gì thêm
//
//   KIỂU 2 — chỉ TÊN FILE, do admin upload qua multer:
//       "1782640071934.png"
//       → phải ghép thành  http://localhost:3000/assets/1782640071934.png
//         (khớp với app.use("/assets", express.static(...)) trong router.js)
//
// Nếu không có hàm này, mỗi component phải tự viết logic ghép chuỗi -> vừa lặp
// code vừa dễ sai. Đây là ví dụ tốt về việc TÁCH HÀM TIỆN ÍCH DÙNG CHUNG.
// ============================================================================

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

/**
 * Trả về URL ảnh sản phẩm:
 * - hinhanh là URL đầy đủ (http...) → dùng trực tiếp (ảnh CDN)
 * - ngược lại → ảnh upload qua admin, phục vụ từ backend /assets
 */
export function productImageUrl(hinhanh) {
  // ① Không có ảnh -> trả ảnh mặc định, tránh thẻ <img> bị vỡ
  if (!hinhanh) return "/highlandWhiteLogo.png";
  // ② Đã là URL đầy đủ (http/https) -> dùng nguyên. Cờ `i` = không phân biệt hoa thường
  if (/^https?:\/\//i.test(hinhanh)) return hinhanh;
  // ③ Bỏ dấu "/" ở đầu nếu có, để bước ghép chuỗi không bị "//" (2 gạch)
  const normalized = String(hinhanh).replace(/^\//, "");
  if (normalized.startsWith("http")) return normalized; // dự phòng cho URL thiếu chuẩn
  // ④ Dữ liệu cũ đã có sẵn tiền tố "assets/" -> chỉ cần thêm domain
  if (normalized.startsWith("assets/")) return `${BASE_URL}/${normalized}`;
  // ⑤ Trường hợp phổ biến nhất: chỉ có tên file -> ghép đủ domain + /assets/
  return `${BASE_URL}/assets/${normalized}`;
}

export function publicImageUrl(path, fallback = "/highlandWhiteLogo.png") {
  if (!path) return fallback;
  if (/^https?:\/\//i.test(path)) return path;
  const base = process.env.PUBLIC_URL || "";
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export default productImageUrl;
