import React, { useEffect, useRef, useState } from "react";
import axiosInstance from "../../api/axiosConfig";
import FieldError from "../Common/FieldError";
import { hasErrors, validateProduct } from "../../utils/validate";

// ============================================================================
// AddProduct.jsx — MODAL THÊM SẢN PHẨM MỚI (Admin)
// ----------------------------------------------------------------------------
// ⭐ ĐIỂM KỸ THUẬT QUAN TRỌNG NHẤT: DÙNG FormData ĐỂ GỬI KÈM FILE ẢNH
//
//   Request thường (JSON) KHÔNG gửi được file nhị phân. Phải dùng FormData,
//   trình duyệt sẽ tự đặt Content-Type: multipart/form-data kèm boundary.
//   Ở phía server, multer (khai báo trong router.js) tách gói này ra:
//       các trường text → req.body
//       file ảnh        → req.file
//   Tên "hinhanh" trong formData.append("hinhanh", file) PHẢI KHỚP CHÍNH XÁC
//   với upload.single("hinhanh") ở router.js, sai tên là mất ảnh.
//
//   ⚠️ TUYỆT ĐỐI KHÔNG tự set header Content-Type khi gửi FormData — nếu tự đặt
//      sẽ thiếu chuỗi `boundary` và server không parse được. Ở đây code không
//      đặt gì cả → đúng.
//
// ⭐ BỐN TẦNG VALIDATE trước khi gửi (validateProduct, lỗi hiện dưới từng ô):
//   ① Tên sản phẩm không được rỗng
//   ② Số lượng phải là SỐ NGUYÊN ≥ 0  (Number.isInteger chặn cả "5.5")
//   ③ Giá bán phải > 0                 (không cho món giá 0đ hoặc âm)
//   ④ Bắt buộc chọn ảnh
//   ⚠️ Backend KHÔNG kiểm tra lại bất kỳ điều nào — gọi API trực tiếp là ghi
//      được sản phẩm giá âm vào CSDL. Nên bổ sung validate ở createProduct.
//
// ⚠️ `instanceof File` đảm bảo chỉ append khi thực sự có file, tránh gửi chuỗi rỗng.
// ============================================================================

export default function AddProduct({ close }) {
  const [product, setProduct] = useState({
    tensp: "",
    soluong: "",
    idType: "1",
    giaban: "",
    motasanpham: "",
    thuonghieu: "",
    hinhanh: null,
  });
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
    (t) => String(t.idType) === String(product.idType)
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e) => {
    setProduct({ ...product, hinhanh: e.target.files[0] });
    setErrors({ ...errors, hinhanh: "" });
  };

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
  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateProduct(product, { requireImage: true });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    const formData = new FormData();
    formData.append("tensp", product.tensp);
    formData.append("soluong", product.soluong);
    formData.append("idType", product.idType);
    formData.append("giaban", product.giaban);
    formData.append("motasanpham", product.motasanpham);
    formData.append("thuonghieu", product.thuonghieu);
    if (product.hinhanh instanceof File) {
      formData.append("hinhanh", product.hinhanh);
    }

    try {
      await axiosInstance.post("/Product", formData);
      alert("Thêm sản phẩm thành công");
      close();
    } catch (error) {
      console.error("Lỗi khi thêm sản phẩm:", error);
      alert(
        error.response?.data?.error ||
          "Thêm sản phẩm thất bại. Vui lòng kiểm tra lại."
      );
    }
  };
  return (
    <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-8 rounded-md shadow-md w-full md:w-4/5 lg:w-3/4 xl:w-2/3 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-medium mb-4">Thêm Sản phẩm mới</h2>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <input
              type="text"
              name="tensp"
              placeholder="Tên sản phẩm"
              value={product.tensp}
              onChange={handleChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.tensp} />
          </div>
          <div>
            <input
              type="number"
              name="soluong"
              placeholder="Số lượng"
              value={product.soluong}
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
                {selectedType
                  ? `${selectedType.type_name} ${selectedType.idType}`
                  : "Chọn loại sản phẩm"}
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
                          setProduct({ ...product, idType: String(item.idType) });
                          setErrors({ ...errors, idType: "" });
                          setTypeOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 bg-white text-gray-800 transition-colors hover:bg-[#F2E7D6]"
                      >
                        {item.type_name} {item.idType}
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            <FieldError message={errors.idType} />
          </div>
          <div>
            <input
              type="number"
              name="giaban"
              placeholder="Giá bán"
              value={product.giaban}
              onChange={handleChange}
              className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            />
            <FieldError message={errors.giaban} />
          </div>
          <textarea
            name="motasanpham"
            placeholder="Mô tả sản phẩm"
            value={product.motasanpham}
            onChange={handleChange}
            className="border border-gray-300 rounded-md px-3 py-2 w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
          />
          <input
            type="text"
            name="thuonghieu"
            placeholder="Thương hiệu"
            value={product.thuonghieu}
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
          <button
            type="submit"
            className="bg-orange-600 text-white px-4 py-2 rounded-md font-bold shadow-md transition-colors hover:bg-orange-700"
          >
            Thêm sản phẩm
          </button>{" "}
          <button
            type="button"
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md transition-colors hover:bg-gray-100"
            onClick={close}
          >
            Hủy
          </button>
        </form>
      </div>
    </div>
  );
}
