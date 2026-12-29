import React, { useState, useEffect } from "react";
import axiosInstance from "../../../api/axiosConfig";
import UserForm from "../../../Components/Account/UserForm";
import { formatDate } from "../../../Components/Common/finance";

// ============================================================================
// UserTable.jsx — QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG (CRUD)
// ----------------------------------------------------------------------------
// ⭐ MẪU "FORM DÙNG CHUNG CHO CẢ THÊM VÀ SỬA" — điểm thiết kế đáng nêu:
//   Chỉ có MỘT component <UserForm>, phân biệt 2 chế độ bằng state `editingUser`:
//     editingUser = null       → chế độ THÊM  → POST /users
//     editingUser = {object}   → chế độ SỬA   → PUT  /users/:id
//   Việc quyết định nằm ở handleFormSubmit. Cách này tránh phải viết 2 form
//   gần như giống hệt nhau (giảm trùng lặp code).
//
// ⭐ MODAL XÁC NHẬN XÓA bằng state `confirmUser`:
//     null      → không hiện modal
//     {user}    → hiện modal hỏi "Bạn có chắc muốn xóa <tên>?"
//   Đây là cách làm ĐÚNG cho thao tác không thể hoàn tác.
//   ⚠️ Đối chiếu: AdminProducts.jsx xóa thẳng không hỏi -> nên thống nhất lại.
//
// ⚠️ HAI VẤN ĐỀ BẢO MẬT KẾ THỪA TỪ BACKEND (xem AdminController):
//   (a) GET /users dùng SELECT * -> hash mật khẩu của MỌI người dùng bị trả về
//       trình duyệt và UserForm nạp sẵn vào ô password.
//   (b) PUT /users/:id KHÔNG hash lại mật khẩu -> nếu admin gõ mật khẩu mới,
//       DB lưu chuỗi THÔ và người dùng đó không đăng nhập được nữa.
//   => Khi demo phần "sửa tài khoản", nên tránh thay đổi ô mật khẩu.
// ============================================================================

const UserTable = () => {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null); // null = thêm mới, object = đang sửa
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [confirmUser, setConfirmUser] = useState(null); // tài khoản đang chờ xác nhận xóa

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get("/users");
      setUsers(response.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Thực sự xóa sau khi người dùng bấm "Xóa" trong modal xác nhận
  const confirmDelete = async () => {
    if (!confirmUser) return;
    try {
      await axiosInstance.delete(`/users/${confirmUser.idnguoidung}`);
      fetchUsers();
    } catch (err) {
      console.log(err);
    } finally {
      setConfirmUser(null);
    }
  };

  // ⭐ Điểm rẽ nhánh THÊM / SỬA — xem giải thích ở đầu file
  const handleFormSubmit = async (formData) => {
    try {
      if (editingUser) {
        await axiosInstance.put(`/users/${editingUser.idnguoidung}`, formData); // SỬA
      } else {
        await axiosInstance.post("/users", formData); // THÊM MỚI
      }
      fetchUsers(); // tải lại danh sách để bảng khớp với CSDL
      setIsFormOpen(false);
      setEditingUser(null);
    } catch (err) {
      console.log(err);
    }
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const openAddForm = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };
  const closeForm = () => {
    setIsFormOpen(false);
  };

  return (
    <div className="bg-white min-h-screen px-8 py-8">
      <button
        className="bg-white border border-orange-600 text-orange-600 px-4 py-2 rounded-md font-bold mb-4 transition-colors hover:bg-orange-600 hover:text-white"
        onClick={openAddForm}
      >
        + Thêm tài khoản
      </button>
      {isFormOpen && (
        <UserForm
          user={editingUser}
          onSubmit={handleFormSubmit}
          closeForm={closeForm}
        />
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300">
          <thead className="bg-gray-300">
            <tr>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">ID</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Tên</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Tuổi</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Giới tính</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Ngày sinh</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Số điện thoại</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Vai trò</th>
              <th className="px-4 py-2 border-b text-xs font-bold text-black uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.idnguoidung} className="hover:bg-gray-100">
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.idnguoidung}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.email}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.ten}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.tuoi}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.gioitinh}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">
                  {formatDate(user.ngaysinh)}
                </td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.sdt}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-900">{user.role}</td>
                <td className="px-4 py-2 border-b">
                  <div className="flex space-x-2">
                    <button
                      className="bg-white border border-blue-600 text-blue-600 px-3 py-1 rounded-md text-sm font-bold transition-colors hover:bg-blue-600 hover:text-white"
                      onClick={() => openEditForm(user)}
                    >
                      Sửa
                    </button>
                    <button
                      className="bg-white border border-red-600 text-red-600 px-3 py-1 rounded-md text-sm font-bold transition-colors hover:bg-red-600 hover:text-white"
                      onClick={() => setConfirmUser(user)}
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal xác nhận xóa tài khoản */}
      {confirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Xác nhận xóa
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn xóa tài khoản{" "}
              <span className="font-semibold">
                {confirmUser.ten || confirmUser.email}
              </span>{" "}
              không? Hành động này không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmUser(null)}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTable;
