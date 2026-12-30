import { productImageUrl } from "../../Components/Common/imageUrl";
import axiosInstance from "../../api/axiosConfig";
import React, { useCallback, useEffect, useState } from "react";
import Pagination from "../../Components/Common/Pagination";
import AddProduct from "../../Components/Product/AddProduct";
import UpdateProduct from "../../Components/Product/UpdateProduct";
import { useNavigate } from "react-router-dom";

// ============================================================================
// AdminProducts.jsx — QUẢN LÝ SẢN PHẨM (bảng + tìm kiếm + phân trang + CRUD)
// ----------------------------------------------------------------------------
// ⭐ TÌM KIẾM + PHÂN TRANG Ở SERVER: mỗi lần đổi từ khóa hoặc trang thì gọi lại
//   GET /getProductinadmin?search=...&page=... và chỉ nhận đúng 8 món.
//
// ⚠️ Bấm [Xóa] là xóa NGAY, không có hộp thoại xác nhận (UserTable.jsx thì có).
//    Nên bổ sung cho nhất quán và tránh xóa nhầm khi demo.
// ============================================================================

export default function AdminProducts() {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [isOpenUpdate, setIsOpenUpdate] = useState(false);

  const navigate = useNavigate();
  const roleuser = localStorage.getItem("role");
  useEffect(() => {
    if (roleuser === "Customer") {
      navigate("/");
    }
  }, [navigate, roleuser]);

  const fetchData = useCallback(async () => {
    try {
      const { data: result } = await axiosInstance.get("/getProductinadmin", {
        params: { search: searchTerm.trim(), page: currentPage },
      });
      setData(result.products);
      setTotalPages(result.totalPages);
      setCurrentPage(result.page); // server lùi trang nếu vừa xóa món cuối của trang
    } catch (err) {
      console.error("Lỗi tải sản phẩm:", err);
    }
  }, [searchTerm, currentPage]);

  // Chờ 250ms sau lần gõ cuối rồi mới tìm, tránh gọi API ở từng phím bấm
  useEffect(() => {
    const timer = setTimeout(fetchData, 250);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset về trang đầu tiên khi tìm kiếm
  };

  const closeUpdate = () => {
    setIsOpenUpdate(false);
  };

  const closeCreate = () => {
    setIsOpenAdd(false);
  };

  const updateProduct = (product) => {
    setSelectedProduct(product);
    setIsOpenUpdate(true);
  };

  // ⚠️ Xóa NGAY không hỏi lại. Sau khi xóa gọi fetchData() để tải lại danh sách
  //    từ server (khác với cập nhật lạc quan ở các trang khác) — chậm hơn một
  //    chút nhưng chắc chắn dữ liệu hiển thị khớp với CSDL.
  const deleteProduct = async (idsp) => {
    try {
      await axiosInstance.delete(`/Product/${idsp}`);
      alert("Product deleted successfully");
      fetchData();
    } catch (error) {
      alert("Error deleting product");
    }
  };

  return (
    <div className="overflow-x-auto w-full bg-white min-h-screen p-8">
      <div className="mb-4 flex items-center gap-3">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          className="border-2 border-gray-300 rounded-md px-3 py-2 w-80 transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
          value={searchTerm}
          onChange={handleSearch}
        />
        <button
          onClick={() => setIsOpenAdd(true)}
          className="py-2.5 px-4 bg-white border border-orange-600 text-orange-600 rounded-md font-bold shadow-md hover:bg-orange-600 hover:text-white transition duration-200 ease-in"
        >
          + Thêm sản phẩm
        </button>
      </div>
      <table className="min-w-full bg-white border border-gray-300 rounded-md">
        <thead>
          <tr className="bg-gray-300 border-b border-gray-300">
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              ID
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Hình ảnh
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Tên sản phẩm
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Giá bán
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Số lượng
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Loại sản phẩm
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Thương hiệu
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Mô tả sản phẩm
            </th>
            <th className="px-6 py-3 text-left text-xs font-bold text-black uppercase tracking-wider">
              Hành động
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.map((product) => (
            <tr key={product.idsp}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.idsp}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <img
                  src={productImageUrl(product.hinhanh)}
                  alt={product.tensp}
                  className="h-10 w-10 object-cover rounded-full"
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.tensp}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.giaban}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.soluong}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.type_name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.thuonghieu}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.motasanpham}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <button
                  onClick={() => updateProduct(product)}
                  className="bg-white border border-blue-600 text-blue-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-blue-600 hover:text-white"
                >
                  Sửa
                </button>
                <button
                  className="bg-white border border-red-600 text-red-600 px-3 py-1 rounded-md font-bold ml-2 transition-colors hover:bg-red-600 hover:text-white"
                  onClick={() => deleteProduct(product.idsp)}
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onChange={setCurrentPage}
      />
      {isOpenAdd && <AddProduct close={() => closeCreate()} />}
      {isOpenUpdate && (
        <UpdateProduct
          product={selectedProduct}
          onClose={() => closeUpdate()}
          onUpdate={() => {
            setSelectedProduct(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
}
