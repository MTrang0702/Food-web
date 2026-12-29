import { productImageUrl } from "../../Components/Common/imageUrl";
import axiosInstance from "../../api/axiosConfig";
import React, { useEffect, useState } from "react";
import AddProduct from "../../Components/Product/AddProduct";
import UpdateProduct from "../../Components/Product/UpdateProduct";
import { useNavigate } from "react-router-dom";

// ============================================================================
// AdminProducts.jsx — QUẢN LÝ SẢN PHẨM (bảng + tìm kiếm + phân trang + CRUD)
// ----------------------------------------------------------------------------
// ⭐ HAI KỸ THUẬT CHÍNH CẦN GIẢI THÍCH KHI BÁO CÁO:
//
//   ① TÌM KIẾM + PHÂN TRANG ĐỀU Ở PHÍA CLIENT
//      Tải toàn bộ sản phẩm 1 lần rồi cắt mảng để hiển thị.
//      CHUỖI XỬ LÝ:  data → filteredData (lọc) → currentProducts (cắt trang)
//      Quan trọng: LỌC TRƯỚC, CẮT TRANG SAU — nếu làm ngược thì chỉ tìm được
//      trong phạm vi trang đang xem.
//
//   ② CÔNG THỨC CẮT TRANG (chuẩn, dùng lại y hệt ở AdminNews.jsx):
//         indexOfLast  = currentPage × productsPerPage
//         indexOfFirst = indexOfLast − productsPerPage
//         .slice(indexOfFirst, indexOfLast)
//      Trang 2, 8 món/trang → last = 16, first = 8 → lấy phần tử [8..15] ✓
//      Số nút trang = Math.ceil(tổng số món sau lọc / số món mỗi trang)
//
// ⚠️ Bấm [Xóa] là xóa NGAY, không có hộp thoại xác nhận (UserTable.jsx thì có).
//    Nên bổ sung cho nhất quán và tránh xóa nhầm khi demo.
// ============================================================================

export default function AdminProducts() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(8); // Số sản phẩm trên mỗi trang
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [isOpenUpdate, setIsOpenUpdate] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);
  const navigate = useNavigate();
  const roleuser = localStorage.getItem("role");
  useEffect(() => {
    if (roleuser === "Customer") {
      navigate("/");
    }
  }, [navigate, roleuser]);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/getProductinadmin");
      setData(response.data.products);
      console.log(response.data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // ⭐ CHI TIẾT QUAN TRỌNG: phải reset về trang 1 khi tìm kiếm.
    // Nếu đang ở trang 5 mà gõ từ khóa chỉ còn 2 kết quả, không reset thì
    // bảng sẽ TRỐNG TRƠN (vì .slice(32, 40) của mảng 2 phần tử = []).
    setCurrentPage(1); // Reset về trang đầu tiên khi tìm kiếm
  };

  // Lọc theo TÊN SẢN PHẨM **HOẶC** TÊN LOẠI (quan hệ HOẶC — dùng ||)
  // ⚠️ product.type_name có thể là null (sản phẩm chưa gán loại, hoặc loại đã
  //    bị xóa với ON DELETE SET NULL) -> .toLowerCase() sẽ NÉM LỖI, vỡ trang.
  //    Sửa: (product.type_name || "").toLowerCase()
  const filteredData = data.filter(
    (product) =>
      product.tensp.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.type_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const closeUpdate = () => {
    setIsOpenUpdate(false);
  };

  const closeCreate = () => {
    setIsOpenAdd(false);
  };

  // ⭐ CẮT TRANG: xem công thức đã giải thích ở đầu file.
  // Lưu ý cắt trên `filteredData` (đã lọc) chứ không phải `data` (gốc).
  // Tính toán index của sản phẩm đầu và cuối cùng trên từng trang
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredData.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  const updateProduct = (product) => {
    setSelectedProduct(product);
    setIsOpenUpdate(true);
  };

  // Chuyển đổi trang
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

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
          {currentProducts.map((product) => (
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
      <div className="flex justify-center mt-4">
        {Array.from(
          { length: Math.ceil(filteredData.length / productsPerPage) },
          (_, index) => (
            <button
              key={index}
              onClick={() => paginate(index + 1)}
              className={`mx-1 px-4 py-2 rounded-md font-bold border border-orange-600 shadow-md transition duration-200 ease-in focus:outline-none ${
                currentPage === index + 1
                  ? "bg-orange-600 text-white"
                  : "bg-white text-orange-600 hover:bg-orange-600 hover:text-white"
              }`}
            >
              {index + 1}
            </button>
          )
        )}
      </div>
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
