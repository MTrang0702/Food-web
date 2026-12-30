import React, { useEffect, useRef, useState } from "react";
import axiosInstance from "../../api/axiosConfig";
import FieldError from "../Common/FieldError";
import { hasErrors, validateProduct } from "../../utils/validate";

// ============================================================================
// UpdateProduct.jsx — MODAL SỬA SẢN PHẨM (Admin)
// ----------------------------------------------------------------------------
// Gần giống AddProduct.jsx, KHÁC 3 điểm:
//   ① Khởi tạo state bằng chính object `product` truyền từ AdminProducts
//      -> các ô nhập hiện sẵn dữ liệu cũ (controlled component)
//   ② Gọi PUT /Product/:idsp thay vì POST
//   ③ KHÔNG bắt buộc chọn ảnh mới (chỉ 3 tầng validate thay vì 4)
//
// ⭐ CƠ CHẾ "GIỮ ẢNH CŨ KHI KHÔNG ĐỔI ẢNH" — phối hợp FE + BE:
//     FE: chỉ formData.append("hinhanh", ...) khi `instanceof File` là true.
//         Không chọn file mới → `hinhanh` vẫn là CHUỖI tên file cũ → không append.
//     BE: req.file === undefined → không nối ", hinhanh = ?" vào câu UPDATE
//         → cột ảnh trong CSDL không bị đụng tới.
//   Hai phía phải cùng hiểu quy ước này thì tính năng mới chạy đúng.
//   (Đối chiếu: chức năng SỬA TIN TỨC không có cơ chế này nên bị mất ảnh —
//    xem cảnh báo ở AdminController.updateTinTuc.)
//
// ⭐ HAI CALLBACK từ component cha (AdminProducts.jsx):
//     onUpdate() → gọi fetchData() tải lại bảng cho khớp CSDL
//     onClose()  → đóng modal
//   Mẫu này giúp component con KHÔNG cần biết gì về cách cha quản lý dữ liệu.
// ============================================================================

export default function UpdateProduct({ onClose, product, onUpdate }) {
  // Nhận nguyên object sản phẩm làm giá trị khởi tạo cho form
  const [updatedProduct, setUpdatedProduct] = useState(product);
  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó
  const [Type, setType] = useState();
  const [typeOpen, setTypeOpen] = useState(false);
  const typeRef = useRef(null);

  // Đóng dropdown khi bấm ra ngoài
  useEffect(() => {
    const onClickOutside = (e) => {
      if (typeRef.current && !typeRef.current.contains(e.target)) {
        setTypeOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const selectedType = Type?.find(
    (t) => String(t.idType) === String(updatedProduct.idType)
  );

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/getType");
      setType(response.data);
      console.log(response.data);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUpdatedProduct({ ...updatedProduct, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e) => {
    setUpdatedProduct({ ...updatedProduct, hinhanh: e.target.files[0] });
    setErrors({ ...errors, hinhanh: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateProduct(updatedProduct, { requireImage: false });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    const formData = new FormData();
    formData.append("tensp", updatedProduct.tensp);
    formData.append("soluong", updatedProduct.soluong);
    formData.append("idType", updatedProduct.idType);
    formData.append("giaban", updatedProduct.giaban);
    formData.append("motasanpham", updatedProduct.motasanpham);
    formData.append("thuonghieu", updatedProduct.thuonghieu);
    // ⭐ MẤU CHỐT GIỮ ẢNH CŨ: chỉ gửi ảnh khi admin THỰC SỰ chọn file mới.
    //   Không chọn -> `hinhanh` vẫn là chuỗi tên file cũ (không phải File)
    //   -> không append -> req.file undefined -> BE không sửa cột ảnh.
    if (updatedProduct.hinhanh instanceof File) {
      formData.append("hinhanh", updatedProduct.hinhanh);
    }

    try {
      await axiosInstance.put(`/Product/${updatedProduct.idsp}`, formData);
      alert("Cập nhật sản phẩm thành công");
      onUpdate();
      onClose();
    } catch (error) {
      console.error("Lỗi khi cập nhật sản phẩm:", error);
      alert(
        error.response?.data?.error ||
          error.message ||
          "Cập nhật sản phẩm thất bại. Vui lòng thử lại."
      );
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-8 rounded-md shadow-md w-full md:w-4/5 lg:w-3/4 xl:w-2/3 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-medium mb-4">Sửa Sản phẩm</h2>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <input
              type="text"
              name="tensp"
              placeholder="Tên sản phẩm"
              value={updatedProduct.tensp}
              onChange={handleChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.tensp} />
          </div>
          <div>
            <input
              type="text"
              name="soluong"
              placeholder="Số lượng"
              value={updatedProduct.soluong}
              onChange={handleChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.soluong} />
          </div>

          {/* Dropdown loại sản phẩm tùy chỉnh để kiểm soát màu khi di chuột */}
          <div ref={typeRef} className="relative">
            <button
              type="button"
              onClick={() => setTypeOpen((v) => !v)}
              className="w-full flex items-center justify-between gap-3 border border-gray-300 rounded-md px-3 py-2 bg-white text-left transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            >
              <span>
                {selectedType ? selectedType.type_name : "Chọn loại sản phẩm"}
              </span>
              <svg
                className={`h-4 w-4 shrink-0 transition-transform ${typeOpen ? "rotate-180" : ""}`}
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M6 8l4 4 4-4" />
              </svg>
            </button>

            {typeOpen && (
              <ul className="absolute z-20 mt-1 w-full rounded-md border border-orange-600 bg-white shadow-lg overflow-hidden divide-y divide-orange-600/15">
                {Type &&
                  Type.map((item) => (
                    <li key={item.idType}>
                      <button
                        type="button"
                        onClick={() => {
                          setUpdatedProduct({
                            ...updatedProduct,
                            idType: String(item.idType),
                          });
                          setErrors({ ...errors, idType: "" });
                          setTypeOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 bg-white text-gray-800 transition-colors hover:bg-[#F2E7D6]"
                      >
                        {item.type_name}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            <FieldError message={errors.idType} />
          </div>
          <div>
            <input
              type="text"
              name="giaban"
              placeholder="Giá bán"
              value={updatedProduct.giaban}
              onChange={handleChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.giaban} />
          </div>
          <input
            type="text"
            name="motasanpham"
            placeholder="Mô tả sản phẩm"
            value={updatedProduct.motasanpham}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
          />
          <input
            type="text"
            name="thuonghieu"
            placeholder="Thương hiệu"
            value={updatedProduct.thuonghieu}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
          />
          <div>
            <input
              type="file"
              name="hinhanh"
              onChange={handleFileChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.hinhanh} />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 bg-white border border-gray-300 text-gray-700 rounded-md font-bold transition-colors hover:bg-gray-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="py-2 px-4 bg-white border border-green-600 text-green-600 rounded-md font-bold transition-colors hover:bg-green-600 hover:text-white"
            >
              Cập nhật
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
