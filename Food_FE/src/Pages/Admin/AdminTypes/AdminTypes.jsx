import React, { useState, useEffect } from "react";
import axiosInstance from "../../../api/axiosConfig";
import { useNavigate } from "react-router-dom";
import FieldError from "../../../Components/Common/FieldError";
import { validateRequired } from "../../../utils/validate";

// ============================================================================
// AdminTypes.jsx — QUẢN LÝ LOẠI SẢN PHẨM (danh mục thực đơn)
// ----------------------------------------------------------------------------
// ⭐ MẪU "SỬA NGAY TRONG DÒNG" (inline editing) — khác hẳn AdminProducts dùng modal:
//   State `editType` quyết định dòng nào đang ở chế độ sửa:
//     editType === null                  → tất cả dòng hiển thị bình thường
//     editType.idType === type.idType    → ĐÚNG dòng đó biến thành ô <input>,
//                                          nút [Sửa][Xóa] đổi thành [Cập nhật][Hủy]
//   Phù hợp khi bảng chỉ có 1 trường cần sửa (type_name) — nhanh gọn hơn modal.
//
// ⚠️ RỦI RO NGHIỆP VỤ KHI XÓA LOẠI (điểm quan trọng nên nêu khi báo cáo):
//   Khóa ngoại fk_sanpham_type khai ON DELETE SET NULL, nên xóa 1 loại sẽ khiến
//   mọi sản phẩm thuộc loại đó có idType = NULL. Mà API /getProduct dùng
//   INNER JOIN Type → những sản phẩm ấy BIẾN MẤT khỏi thực đơn khách hàng.
//   Dữ liệu KHÔNG mất (vẫn thấy trong trang admin nhờ LEFT JOIN), nhưng khách
//   không mua được nữa. Thông báo lỗi ở handleDeleteType đã dự đoán tình huống
//   "loại đang được sử dụng", tuy nhiên backend hiện KHÔNG chặn — vẫn xóa được.
//   Hướng sửa: BE kiểm tra COUNT(*) FROM SanPham WHERE idType = ? > 0 thì từ chối.
// ============================================================================

const AdminTypes = () => {
  const [types, setTypes] = useState([]);
  const [newType, setNewType] = useState(""); // ô nhập thêm loại mới
  const [editType, setEditType] = useState(null); // dòng đang được sửa tại chỗ
  const [newTypeError, setNewTypeError] = useState(""); // lỗi dưới ô thêm mới
  const [editTypeError, setEditTypeError] = useState(""); // lỗi dưới ô đang sửa
  const navigate = useNavigate();
  const roleuser = localStorage.getItem("role");
  useEffect(() => {
    if (roleuser === "Customer") {
      navigate("/");
    }
  }, [navigate, roleuser]);
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/getType");
      setTypes(response.data);
    } catch (error) {
      console.error("Error fetching types:", error);
    }
  };

  const handleAddType = async () => {
    const message = validateRequired(newType, "Vui lòng nhập tên loại đồ ăn.");
    setNewTypeError(message);
    if (message) return;
    try {
      await axiosInstance.post("/Type", { type_name: newType });
      setNewType("");
      fetchData();
    } catch (error) {
      console.error("Error adding type:", error);
      setNewTypeError(error.response?.data?.error || "Thêm loại đồ ăn thất bại.");
    }
  };

  const handleDeleteType = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa loại đồ ăn này?")) {
      return;
    }
    try {
      await axiosInstance.delete(`/Type/${id}`);
      fetchData();
    } catch (error) {
      console.error("Error deleting type:", error);
      alert(
        error.response?.data?.error ||
        "Xóa thất bại — có thể loại này đang được sản phẩm sử dụng."
      );  
    }
  };

  const handleEditType = (type) => {
    setEditType(type);
    setEditTypeError("");
  };

  const handleUpdateType = async () => {
    const message = validateRequired(
      editType.type_name,
      "Tên loại đồ ăn không được để trống."
    );
    setEditTypeError(message);
    if (message) return;
    try {
      await axiosInstance.put(`/Type/${editType.idType}`, {
        type_name: editType.type_name,
      });
      setEditType(null);
      fetchData();
    } catch (error) {
      console.error("Error updating type:", error);
      setEditTypeError(
        error.response?.data?.error || "Cập nhật loại đồ ăn thất bại."
      );
    }
  };
  return (
    <div className="bg-white min-h-screen px-8 py-8">
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={newType}
          onChange={(e) => {
            setNewType(e.target.value);
            setNewTypeError("");
          }}
          placeholder="Nhập loại mới"
          className="px-4 py-1.5 border-2 border-gray-300 rounded-md w-full transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
        />
        <button
          className="bg-white border border-orange-600 text-orange-600 px-4 py-1.5 rounded-md font-bold transition-colors hover:bg-orange-600 hover:text-white"
          onClick={handleAddType}
        >
          Thêm
        </button>
      </div>
      <div className="mb-3">
        <FieldError message={newTypeError} />
      </div>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full bg-white border border-gray-300 rounded-md">
          <thead className="bg-gray-300">
            <tr>
              <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                Tên loại
              </th>
              <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {types.map((type) => (
              <tr key={type.idType}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {type.idType}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {editType && editType.idType === type.idType ? (
                    <>
                      <input
                        type="text"
                        value={editType.type_name}
                        onChange={(e) => {
                          setEditType({ ...editType, type_name: e.target.value });
                          setEditTypeError("");
                        }}
                        className="px-4 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
                      />
                      <FieldError message={editTypeError} />
                    </>
                  ) : (
                    type.type_name
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 flex space-x-2">
                  {editType && editType.idType === type.idType ? (
                    <>
                      <button
                        className="bg-white border border-green-600 text-green-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-green-600 hover:text-white"
                        onClick={handleUpdateType}
                      >
                        Cập nhật
                      </button>
                      <button
                        className="bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded-md font-bold transition-colors hover:bg-gray-100"
                        onClick={() => setEditType(null)}
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="bg-white border border-blue-600 text-blue-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-blue-600 hover:text-white"
                        onClick={() => handleEditType(type)}
                      >
                        Sửa
                      </button>

                      <button
                        className="bg-white border border-red-600 text-red-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-red-600 hover:text-white"
                        onClick={() => handleDeleteType(type.idType)}
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminTypes;
