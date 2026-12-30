// ============================================================================
// validate.js — QUY TẮC KIỂM TRA DÙNG CHUNG CHO MỌI FORM (khách + admin)
// ----------------------------------------------------------------------------
// Mỗi hàm trả về CHUỖI LỖI, hoặc "" nếu hợp lệ. Form gom kết quả vào object
// `errors` { tenTruong: "lỗi" } rồi hiển thị dưới từng ô bằng <FieldError />.
// Quy tắc mật khẩu và SĐT phải giống backend (ProductController.js).
// ============================================================================

const isBlank = (value) => value == null || String(value).trim() === "";

export const validateRequired = (value, message) =>
  isBlank(value) ? message : "";

export const validateEmail = (value) => {
  if (isBlank(value)) return "Vui lòng nhập email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
    ? ""
    : "Email không đúng định dạng (VD: ten@gmail.com).";
};

export const validatePassword = (value) => {
  if (isBlank(value)) return "Vui lòng nhập mật khẩu.";
  return value.length >= 8 && /[a-zA-Z]/.test(value) && /[0-9]/.test(value)
    ? ""
    : "Mật khẩu phải có ít nhất 8 ký tự, bao gồm cả chữ và số.";
};

export const validatePhone = (value) => {
  if (isBlank(value)) return "Vui lòng nhập số điện thoại.";
  return /^0\d{9}$/.test(String(value).trim())
    ? ""
    : "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.";
};

// Bỏ các trường không có lỗi. Form hợp lệ khi kết quả không còn khóa nào.
export const collectErrors = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export const hasErrors = (errors) => Object.keys(errors).length > 0;

// Dùng chung cho form Thêm và Sửa sản phẩm.
export const validateProduct = (product, { requireImage }) => {
  const soluong = Number(product.soluong);
  const giaban = Number(product.giaban);
  return collectErrors({
    tensp: validateRequired(product.tensp, "Vui lòng nhập tên sản phẩm."),
    soluong:
      validateRequired(product.soluong, "Vui lòng nhập số lượng.") ||
      (Number.isInteger(soluong) && soluong >= 0
        ? ""
        : "Số lượng phải là số nguyên và không được âm."),
    idType: validateRequired(product.idType, "Vui lòng chọn loại sản phẩm."),
    giaban:
      validateRequired(product.giaban, "Vui lòng nhập giá bán.") ||
      (giaban > 0 ? "" : "Giá bán phải là số lớn hơn 0."),
    hinhanh:
      requireImage && !product.hinhanh ? "Vui lòng chọn ảnh cho sản phẩm." : "",
  });
};

// Dùng chung cho form Thêm và Sửa tin tức.
export const validateNews = (news, { requireImage }) =>
  collectErrors({
    name: validateRequired(news.name, "Vui lòng nhập tên tin tức."),
    day: validateRequired(news.day, "Vui lòng chọn ngày."),
    hour: validateRequired(news.hour, "Vui lòng chọn giờ."),
    hinhanh:
      requireImage && !news.hinhanh ? "Vui lòng chọn ảnh cho tin tức." : "",
  });
