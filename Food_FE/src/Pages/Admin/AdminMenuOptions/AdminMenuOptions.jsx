import React, { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../../api/axiosConfig";
import FieldError from "../../../Components/Common/FieldError";
import { formatCurrencyVND } from "../../../Components/Common/finance";
import { collectErrors, hasErrors, validateRequired } from "../../../utils/validate";

// ============================================================================
// AdminMenuOptions.jsx — QUẢN LÝ GIÁ SIZE & TOPPING
// ----------------------------------------------------------------------------
// Hai bảng Size và Topping cùng cấu trúc (ten, gia) nên dùng chung OptionTable.
// Sửa ở đây là đổi cả giá khách nhìn thấy lẫn giá server dùng để tính tiền.
// Đơn đã đặt không đổi, vì chi tiết đơn lưu bản sao giá lúc mua.
// ============================================================================

const EMPTY = { ten: "", gia: "" };
const CELL = "px-6 py-3 text-left text-sm text-gray-900";
const HEAD = "px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider";
const INPUT =
  "w-full px-3 py-1.5 border-2 border-gray-300 rounded-md hover:border-orange-600 focus:border-orange-600 focus:outline-none";
const button = (color) =>
  `bg-white border px-3 py-1 rounded-md font-bold transition-colors hover:text-white ${color}`;
const BLUE = button("border-blue-600 text-blue-600 hover:bg-blue-600");
const RED = button("border-red-600 text-red-600 hover:bg-red-600");
const GREEN = button("border-green-600 text-green-600 hover:bg-green-600");
const GRAY = button("border-gray-500 text-gray-700 hover:bg-gray-500");

const validateOption = ({ ten, gia }) =>
  collectErrors({
    ten: validateRequired(ten, "Vui lòng nhập tên."),
    gia:
      validateRequired(gia, "Vui lòng nhập giá.") ||
      (Number.isInteger(Number(gia)) && Number(gia) >= 0
        ? ""
        : "Giá phải là số nguyên và không được âm."),
  });

function OptionTable({ title, path, rows, reload }) {
  // editingId: null = không mở form, "new" = thêm mới, còn lại = id đang sửa
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [tableError, setTableError] = useState("");

  const open = (id, values) => {
    setEditingId(id);
    setForm(values);
    setErrors({});
    setTableError("");
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const save = async (e) => {
    e.preventDefault();
    const newErrors = validateOption(form);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    const data = { ten: form.ten.trim(), gia: Number(form.gia) };
    try {
      if (editingId === "new") await axiosInstance.post(path, data);
      else await axiosInstance.put(`${path}/${editingId}`, data);
      setEditingId(null);
      reload();
    } catch (error) {
      const { field = "ten", error: message = "Lưu thất bại, vui lòng thử lại." } =
        error.response?.data || {};
      setErrors({ [field]: message });
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Xóa "${row.ten}"?`)) return;
    setTableError("");
    try {
      await axiosInstance.delete(`${path}/${row.id}`);
      reload();
    } catch (error) {
      setTableError(error.response?.data?.error || "Xóa thất bại.");
    }
  };

  const formId = `form-${path}`;
  // key phải khác key của dòng thường: nếu trùng, React dùng lại nút [Sửa] vừa bấm
  // làm nút [Lưu] (type="submit") và form bị gửi đi ngay lập tức.
  const formRow = (
    <tr key={`form-${editingId}`}>
      <td className={`${CELL} align-top`}>
        <input form={formId} name="ten" aria-label="Tên" value={form.ten} onChange={handleChange} maxLength={50} className={INPUT} />
        <FieldError message={errors.ten} />
      </td>
      <td className={`${CELL} align-top`}>
        <input form={formId} name="gia" aria-label="Phụ phí" type="number" value={form.gia} onChange={handleChange} className={INPUT} />
        <FieldError message={errors.gia} />
      </td>
      <td className={`${CELL} align-top whitespace-nowrap`}>
        <button type="submit" form={formId} className={GREEN}>Lưu</button>
        <button type="button" onClick={() => setEditingId(null)} className={`${GRAY} ml-2`}>Hủy</button>
      </td>
    </tr>
  );

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" onClick={() => open("new", EMPTY)} className={button("border-orange-600 text-orange-600 hover:bg-orange-600")}>
          + Thêm
        </button>
      </div>
      <form id={formId} onSubmit={save} noValidate />
      <FieldError message={tableError} />
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300">
          <thead className="bg-gray-300">
            <tr>
              <th className={HEAD}>Tên</th>
              <th className={HEAD}>Phụ phí</th>
              <th className={HEAD}>Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {editingId === "new" && formRow}
            {rows.map((row) =>
              editingId === row.id ? (
                formRow
              ) : (
                <tr key={row.id}>
                  <td className={CELL}>{row.ten}</td>
                  <td className={CELL}>{formatCurrencyVND(String(row.gia))}</td>
                  <td className={`${CELL} whitespace-nowrap`}>
                    <button type="button" onClick={() => open(row.id, { ten: row.ten, gia: String(row.gia) })} className={BLUE}>Sửa</button>
                    <button type="button" onClick={() => remove(row)} className={`${RED} ml-2`}>Xóa</button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AdminMenuOptions() {
  const [options, setOptions] = useState({ sizes: [], toppings: [] });

  const load = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/menu-options");
      setOptions(response.data);
    } catch (error) {
      console.error("Lỗi tải size, topping:", error);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="bg-white min-h-screen px-8 py-8">
      <OptionTable title="Size" path="/sizes" rows={options.sizes} reload={load} />
      <OptionTable title="Topping" path="/toppings" rows={options.toppings} reload={load} />
    </div>
  );
}
