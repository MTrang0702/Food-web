import { productImageUrl } from "../../Components/Common/imageUrl";
import React, { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosConfig";
import { formatCurrencyVND } from "../../Components/Common/finance";
import FieldError from "../../Components/Common/FieldError";

// ============================================================================
// Orders.jsx — TRANG THEO DÕI ĐƠN HÀNG CỦA KHÁCH
// ----------------------------------------------------------------------------
// ⭐ CÁCH HIỂN THỊ: KHÔNG lọc bằng tab, mà VẼ RA CẢ 5 NHÓM TRẠNG THÁI cùng lúc,
//   mỗi nhóm là 1 khối riêng. Người dùng thấy toàn cảnh đơn hàng của mình.
//   Kỹ thuật: mảng 5 trạng thái .map() ra 5 khối, mỗi khối .filter() các đơn
//   khớp trạng thái đó.
//   (Đối chiếu: trang Admin/OrdersManagerment dùng TAB — chỉ hiện 1 nhóm.)
//
// ⭐ HAI NÚT HÀNH ĐỘNG hiện có ĐIỀU KIỆN theo trạng thái:
//     "Chờ xác nhận" → nút [Huỷ đơn]        → chuyển "Đã hủy"
//     "Đang giao"    → nút [Đã nhận hàng]   → chuyển "Đã giao"
//   Hai mốc còn lại ("Đang xử lý" → "Đang giao") thuộc quyền Admin.
//   => Vòng đời đơn hàng được CHIA ĐÔI trách nhiệm giữa khách và quản trị viên.
//
// ⚠️ BA ĐIỂM CẦN LƯU Ý:
//   (a) Gọi /order/${nameuser} nhưng server bỏ qua tên, luôn trả đơn của người
//       đang đăng nhập theo token.
//   (b) Cập nhật LẠC QUAN: setOrders ngay sau khi API thành công, không gọi
//       lại danh sách. Nếu server ghi lỗi thì giao diện hiển thị sai.
//   (c) Route /Orders không bọc RequireAuth -> vào khi chưa đăng nhập sẽ nhận
//       401 và hiện 5 khối rỗng thay vì chuyển hướng về trang đăng nhập.
// ============================================================================

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const nameuser = localStorage.getItem("Name"); // ⚠️ xem cảnh báo (a)
  // openDetails: object dạng { 12: true, 15: false } — nhớ đơn nào đang mở chi tiết.
  // Dùng object thay vì mảng để tra cứu O(1) theo id và mở nhiều đơn cùng lúc.
  const [openDetails, setOpenDetails] = useState({});

  const [updateError, setUpdateError] = useState(""); // lý do server từ chối thao tác

  const fetchOrders = useCallback(async () => {
    try {
      const response = await axiosInstance.get(`/order/${nameuser}`);
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  }, [nameuser]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Đổi trạng thái đơn — dùng chung cho cả nút [Huỷ đơn] và [Đã nhận hàng].
  // Gọi ĐÚNG endpoint mà Admin cũng dùng: PUT /order/:iddonhang
  const updateOrderStatus = async (id, newStatus) => {
    setUpdateError("");
    try {
      await axiosInstance.put(`/order/${id}`, {
        trangthai: newStatus,
      });
      // Cập nhật cục bộ thay vì gọi lại API -> giao diện đổi tức thì.
      // Đơn sẽ tự "nhảy" sang khối trạng thái khác vì .filter() chạy lại khi render.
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

  const toggleDetail = (id) => {
    setOpenDetails((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      <h1 className="text-3xl font-bold text-center mb-8 uppercase">Orders</h1>
      <FieldError message={updateError} />

      {/* ⭐ Vẽ 5 KHỐI trạng thái. Chuỗi trạng thái phải khớp CHÍNH XÁC (kể cả
          dấu tiếng Việt) với giá trị lưu trong cột `trangthai` của bảng DonHang,
          và khớp với AdminDashboard/OrdersManagerment — chỉ sai 1 dấu là đơn
          hàng "biến mất" khỏi mọi màn hình. Nên tách ra file hằng số dùng chung. */}
      {/* Các trạng thái đơn hàng */}
      {["Chờ xác nhận", "Đang xử lý", "Đang giao", "Đã giao", "Đã hủy"].map(
        (status) => (
          <div key={status} className="bg-gray-100 rounded-lg p-4 mb-4">
            <h2 className="text-xl font-bold mb-2">{status}</h2>
            <div className="flex flex-col gap-3">
              {orders
                .filter((order) => order.trangthai === status)
                .map((order) => (
                  <div
                    key={order.iddonhang}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-4 h-4 ${statusColor[status]} rounded-full`}
                      ></div>
                      <p className="text-gray-700">{`Đơn hàng số #${order.iddonhang}`}</p>
                      <button
                        className="py-2 px-3.5 text-red-600 underline"
                        onClick={() => toggleDetail(order.iddonhang)}
                      >
                        {openDetails[order.iddonhang]
                          ? "Thu gọn"
                          : "Xem chi tiết"}
                      </button>
                    </div>

                    {/* Chi tiết đơn hàng */}
                    {openDetails[order.iddonhang] && (
                      <div className="mt-4 flex flex-col gap-3">
                        {order.details.map((detail) => (
                          <div
                            key={detail.iddonhangchitiet}
                            className="flex items-center space-x-4 "
                          >
                            <img
                              src={productImageUrl(detail.hinhanh)}
                              alt={detail.tensanpham}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                            <div>
                              <p className="text-gray-700">
                                {detail.tensanpham}
                              </p>
                              <p className="text-gray-500">{`Số lượng: ${detail.Quantity}`}</p>
                              <p className="text-gray-500">{`Giá: ${formatCurrencyVND(
                                detail.price.toString()
                              )}`}</p>
                            </div>
                          </div>
                        ))}
                        <p className="text-gray-700">{}</p>
                      </div>
                    )}
                    <div className="border-t border-gray-300 my-3"></div>
                    <p>
                      Tổng giá trị đơn hàng:{" "}
                      <span>
                        {formatCurrencyVND(order.tongtien.toString())}
                      </span>
                    </p>
                    {status === "Chờ xác nhận" && (
                      <button
                        onClick={() =>
                          updateOrderStatus(order.iddonhang, "Đã hủy")
                        }
                        className="mt-4 bg-red-500 text-white px-4 py-2 rounded-md"
                      >
                        Huỷ đơn
                      </button>
                    )}
                    {status === "Đang giao" && (
                      <button
                        onClick={() =>
                          updateOrderStatus(order.iddonhang, "Đã giao")
                        }
                        className="mt-4 bg-green-500 text-white px-4 py-2 rounded-md"
                      >
                        Đã nhận hàng
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )
      )}
    </div>
  );
};

const statusColor = {
  "Chờ xác nhận": "bg-yellow-500",
  "Đang xử lý": "bg-blue-500",
  "Đang giao": "bg-orange-500",
  "Đã giao": "bg-green-500",
  "Đã hủy": "bg-red-500",
};

export default Orders;
