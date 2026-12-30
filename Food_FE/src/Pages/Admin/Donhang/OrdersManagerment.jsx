import { productImageUrl } from "../../../Components/Common/imageUrl";
import React, { useState, useEffect } from "react";
import axiosInstance from "../../../api/axiosConfig";
import { useNavigate } from "react-router-dom";
import FieldError from "../../../Components/Common/FieldError";

// ============================================================================
// OrdersManagerment.jsx — ⭐ QUẢN LÝ ĐƠN HÀNG (màn hình nghiệp vụ chính của Admin)
// ----------------------------------------------------------------------------
// ⭐ VAI TRÒ CỦA ADMIN TRONG VÒNG ĐỜI ĐƠN HÀNG — đẩy đơn qua 2 mốc:
//
//   Chờ xác nhận ──[Xác nhận]──> Đang xử lý ──[Giao hàng]──> Đang giao
//                                                                 │
//                                                    ★ CHÍNH MỐC NÀY TRỪ KHO
//                                                      (ProductController
//                                                       .updateOrderbyId)
//   Hai mốc còn lại thuộc về khách: [Huỷ đơn] và [Đã nhận hàng] (Pages/Cart/Orders.jsx)
//
// ⭐ NÚT HÀNH ĐỘNG HIỆN CÓ ĐIỀU KIỆN theo `order.trangthai` -> Admin KHÔNG THỂ
//   bấm nhảy cóc trạng thái từ giao diện. Gọi thẳng API cũng không được:
//   backend kiểm tra lại bước chuyển và trả 409.
//
// ⭐ CÁCH HIỂN THỊ BẰNG TAB (khác Pages/Cart/Orders.jsx vẽ cả 5 nhóm cùng lúc):
//   `currentStatus` quyết định đang xem nhóm nào; filteredOrders lọc theo
//   ĐỒNG THỜI 2 điều kiện — đúng trạng thái VÀ khớp từ khóa tên người nhận.
//
// ⭐ MẸO GIAO DIỆN: `showDetails` KHÔNG phải dữ liệu từ server mà là cờ do FE
//   tự thêm vào từng object đơn hàng để nhớ trạng thái mở/đóng bảng chi tiết.
//
// ⚠️ order.tennguoinhan có thể null -> .toLowerCase() sẽ ném lỗi và vỡ trang.
//    Sửa: (order.tennguoinhan || "").toLowerCase()
// ============================================================================

export default function OrdersManagement() {
  const [currentStatus, setCurrentStatus] = useState("Chờ xác nhận"); // tab đang mở
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [updateError, setUpdateError] = useState(""); // lý do server từ chối (vd: không đủ hàng)
  const navigate = useNavigate();
  const roleuser = localStorage.getItem("role");
  useEffect(() => {
    if (roleuser === "Customer") {
      navigate("/");
    }
  }, [navigate, roleuser]);
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axiosInstance.get("/getOrderAdmin");
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const handleStatusClick = (status) => {
    setCurrentStatus(status);
  };

  const statuses = [
    "Chờ xác nhận",
    "Đang xử lý",
    "Đang giao",
    "Đã giao",
    "Đã hủy",
  ];

  // Bật/tắt bảng chi tiết của MỘT đơn: duyệt cả mảng, chỉ đảo cờ ở đúng đơn
  // được bấm, các đơn khác giữ nguyên trạng thái mở/đóng của chúng.
  const handleShowDetails = (orderId) => {
    // Toggle the details visibility for the specific order
    setOrders(
      orders.map((order) => ({
        ...order,
        showDetails:
          order.iddonhang === orderId ? !order.showDetails : order.showDetails,
      }))
    );
  };

  // Lọc theo ĐỒNG THỜI 2 điều kiện: đúng tab trạng thái VÀ khớp tên người nhận
  // ⚠️ tennguoinhan null sẽ ném lỗi — xem cảnh báo ở đầu file
  const filteredOrders = orders.filter(
    (order) =>
      order.trangthai === currentStatus &&
      order.tennguoinhan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ⭐ Gọi CÙNG endpoint PUT /order/:id mà khách hàng dùng.
  //   Khi newStatus === "Đang giao", backend sẽ chạy thêm nhánh TRỪ TỒN KHO.
  //   Sau khi đổi, đơn tự biến mất khỏi tab hiện tại và xuất hiện ở tab kế tiếp
  //   (vì filteredOrders lọc lại theo trạng thái mới).
  const updateOrderStatus = async (id, newStatus) => {
    setUpdateError("");
    try {
      await axiosInstance.put(`/order/${id}`, {
        trangthai: newStatus,
      });
      // Cập nhật trạng thái trong giao diện
      setOrders(
        orders.map((order) =>
          order.iddonhang === id ? { ...order, trangthai: newStatus } : order
        )
      );
    } catch (error) {
      console.error("Error updating order status:", error);
      setUpdateError(
        error.response?.data?.error || "Không cập nhật được đơn hàng."
      );
      fetchOrders(); // đơn có thể đã đổi trạng thái ở nơi khác -> tải lại
    }
  };
  return (
    <div className="flex-1 bg-white min-h-screen px-8 py-8">
      <div className="flex justify-between items-center bg-mintra-header text-white rounded-md overflow-hidden">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => handleStatusClick(status)}
            className={`flex-1 px-4 py-2 text-center transition-colors hover:bg-[#6B1414] ${
              currentStatus === status ? "bg-[#6B1414]" : "bg-mintra-header"
            }`}
          >
            {status}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <FieldError message={updateError} />
        <div className="flex mt-4">
          <input
            type="text"
            placeholder="Search by recipient name"
            className="px-4 py-2 border-2 border-gray-300 rounded-md w-full mb-3 transition-colors hover:border-orange-600 focus:border-orange-600 focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-300 rounded-md">
            <thead className="bg-gray-300">
              <tr>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Tên người nhận
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Số điện thoại
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Địa chỉ nhận
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Tổng tiền
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.iddonhang}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.iddonhang}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.tennguoinhan}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.sdtnguoinhan}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.diachinhan}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.tongtien}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.trangthai}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 flex flex-col ">
                    <button
                      className="bg-white border border-blue-600 text-blue-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-blue-600 hover:text-white"
                      onClick={() => handleShowDetails(order.iddonhang)}
                    >
                      {order.showDetails ? "Ẩn chi tiết" : "Chi tiết"}
                    </button>
                    {order.trangthai === "Chờ xác nhận" && (
                      <button
                        onClick={() =>
                          updateOrderStatus(order.iddonhang, "Đang xử lý")
                        }
                        className="mt-4 bg-white border border-green-600 text-green-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-green-600 hover:text-white"
                      >
                        Xác nhận
                      </button>
                    )}
                    {order.trangthai === "Đang xử lý" && (
                      <button
                        onClick={() =>
                          updateOrderStatus(order.iddonhang, "Đang giao")
                        }
                        className="mt-4 bg-white border border-green-600 text-green-600 px-3 py-1 rounded-md font-bold transition-colors hover:bg-green-600 hover:text-white"
                      >
                        Giao hàng
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4">
          {filteredOrders.map(
            (order) =>
              order.showDetails && (
                <div key={order.iddonhang} className="mt-4">
                  <h3 className="text-xl font-semibold">
                    Order ID: {order.iddonhang}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full bg-white border border-gray-300 rounded-md">
                      <thead className="bg-[#F2E7D6]">
                        <tr>
                          <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                            Tên sản phẩm
                          </th>
                          <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                            Giá
                          </th>
                          <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                            Số lượng
                          </th>
                          <th className="px-6 py-3 border-b text-left text-xs font-bold text-black uppercase tracking-wider">
                            Hình ảnh
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {order.details.map((item) => (
                          <tr key={item.iddonhangchitiet}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {item.tensanpham}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {item.price}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {item.Quantity}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <img
                                src={productImageUrl(item.hinhanh)}
                                alt={item.tensanpham}
                                className="w-16 h-16 object-cover"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
          )}
        </div>
      </div>
    </div>
  );
}
