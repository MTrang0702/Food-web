import React, { useState, useEffect } from "react";
import FieldError from "../Common/FieldError";
import {
  collectErrors,
  hasErrors,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
} from "../../utils/validate";

// Date -> "YYYY-MM-DD" theo giờ máy, đúng định dạng <input type="date"> cần.
// Không dùng toISOString() vì đổi sang UTC sẽ lùi mất 1 ngày ở múi giờ Việt Nam.
const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Tuổi, ngày sinh, SĐT không bắt buộc: chỉ kiểm tra khi có nhập.
const validateUser = (data, isEditing) => {
  const tuoi = Number(data.tuoi);
  return collectErrors({
    email: validateEmail(data.email),
    password:
      isEditing && !data.password ? "" : validatePassword(data.password),
    ten: validateRequired(data.ten, "Vui lòng nhập tên."),
    tuoi:
      data.tuoi === "" || (Number.isInteger(tuoi) && tuoi >= 1 && tuoi <= 120)
        ? ""
        : "Tuổi phải là số nguyên từ 1 đến 120.",
    ngaysinh:
      data.ngaysinh > toDateInput(new Date())
        ? "Ngày sinh không được ở tương lai."
        : "",
    sdt: data.sdt.trim() ? validatePhone(data.sdt) : "",
  });
};

const UserForm = ({ user, onSubmit, closeForm }) => {
  const isEditing = Boolean(user);
  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó
  const [submitError, setSubmitError] = useState(""); // lỗi chung từ server
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    ten: "",
    tuoi: "",
    gioitinh: "Nam",
    ngaysinh: "",
    sdt: "",
    role: "Customer", // Default role
  });

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || "",
        password: "", // để trống = giữ mật khẩu cũ
        ten: user.ten || "",
        tuoi: user.tuoi || "",
        gioitinh: user.gioitinh || "Nam",
        ngaysinh: toDateInput(user.ngaysinh),
        sdt: user.sdt || "",
        role: user.role || "Customer",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    const newErrors = validateUser(formData, isEditing);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    try {
      // Ô không bắt buộc để trống -> gửi null, vì MySQL không nhận "" cho INT/DATE
      await onSubmit({
        ...formData,
        email: formData.email.trim(),
        ten: formData.ten.trim(),
        tuoi: formData.tuoi === "" ? null : Number(formData.tuoi),
        ngaysinh: formData.ngaysinh || null,
        sdt: formData.sdt.trim() || null,
      });
    } catch (err) {
      const { field, error } = err.response?.data || {};
      if (field) setErrors({ [field]: error });
      else setSubmitError(error || "Lưu tài khoản thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 bg-opacity-50 ">
      <div className="bg-white p-8 rounded-md shadow-md w-full md:w-4/5 lg:w-3/4 xl:w-2/3 max-h-[90vh] overflow-y-auto">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded px-2 pt-2 pb-2 overflow-y-auto"
        >
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="email"
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.email} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder={isEditing ? "Để trống nếu không đổi mật khẩu" : ""}
              value={formData.password}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.password} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="ten"
            >
              Name
            </label>
            <input
              type="text"
              name="ten"
              value={formData.ten}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.ten} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="tuoi"
            >
              Age
            </label>
            <input
              type="number"
              name="tuoi"
              value={formData.tuoi}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.tuoi} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="gioitinh"
            >
              Gender
            </label>
            <select
              name="gioitinh"
              value={formData.gioitinh}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="ngaysinh"
            >
              Birthdate
            </label>
            <input
              type="date"
              name="ngaysinh"
              value={formData.ngaysinh}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.ngaysinh} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="sdt"
            >
              Phone
            </label>
            <input
              type="text"
              name="sdt"
              value={formData.sdt}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            />
            <FieldError message={errors.sdt} />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="role"
            >
              Role
            </label>
            <select
              name="role"
              id="role"
              value={formData.role}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none focus:shadow-outline"
            >
              <option value="Customer">Customer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          {submitError && (
            <p className="text-red-600 text-sm font-medium mb-3 text-right">
              {submitError}
            </p>
          )}
          <div className="flex justify-end space-x-2">
            <button
              type="submit"
              className="bg-white border border-green-600 text-green-600 font-bold py-2 px-4 rounded-md transition-colors hover:bg-green-600 hover:text-white focus:outline-none"
            >
              Cập nhật
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="bg-white border border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-md transition-colors hover:bg-gray-100 focus:outline-none"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
