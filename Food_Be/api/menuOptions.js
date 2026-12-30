// ============================================================================
// menuOptions.js — BẢNG GIÁ SIZE & TOPPING DÙNG ĐỂ TÍNH TIỀN Ở SERVER
// ----------------------------------------------------------------------------
// Giao diện (Food_FE/src/Pages/Detail/ProductDetail.jsx) có bảng giá giống hệt
// để hiển thị. Số tiền ghi vào đơn hàng luôn tính theo bảng ở ĐÂY.
// ⚠️ Đổi giá thì phải sửa CẢ HAI nơi, nếu lệch nhau server sẽ từ chối đơn (409).
// ============================================================================

const SIZE_PRICES = new Map([
  ["S", 0],
  ["M", 6000],
  ["L", 10000],
]);

const TOPPING_PRICES = new Map([
  ["Trân châu đường đen", 8000],
  ["Thạch trái cây", 6000],
  ["Kem cheese", 10000],
  ["Sốt caramel", 5000],
  ["Kem tươi", 7000],
]);

module.exports = { SIZE_PRICES, TOPPING_PRICES };
