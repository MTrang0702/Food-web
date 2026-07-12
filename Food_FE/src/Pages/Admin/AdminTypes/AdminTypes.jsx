import React, { useState, useEffect } from "react";
import axiosInstance from "../../../api/axiosConfig";
import { useNavigate } from "react-router-dom";

const AdminTypes = () => {
  const [types, setTypes] = useState([]);
  const [newType, setNewType] = useState("");
  const [editType, setEditType] = useState(null);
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
    try {
      await axiosInstance.post("/Type", { type_name: newType });
      setNewType("");
      fetchData();
    } catch (error) {
      console.error("Error adding type:", error);
    }
  };

  const handleDeleteType = async (id) => {
    try {
      await axiosInstance.delete(`/Type/${id}`);
      fetchData();
    } catch (error) {
      console.error("Error deleting type:", error);
    }
  };

  const handleEditType = (type) => {
    setEditType(type);
  };

  const handleUpdateType = async () => {
    try {
      await axiosInstance.put(`/Type/${editType.idType}`, {
        type_name: editType.type_name,
      });
      setEditType(null);
      fetchData();
    } catch (error) {
      console.error("Error updating type:", error);
    }
  };
  return (
    <div className="bg-white min-h-screen px-8 py-8">
      <div className="flex items-center space-x-2 mb-3">
        <input
          type="text"
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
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
                    <input
                      type="text"
                      value={editType.type_name}
                      onChange={(e) =>
                        setEditType({ ...editType, type_name: e.target.value })
                      }
                      className="px-4 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
                    />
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
