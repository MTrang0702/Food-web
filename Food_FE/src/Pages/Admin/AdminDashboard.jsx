import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

// ============================================================================
// AdminDashboard.jsx — MÀN HÌNH TỔNG QUAN QUẢN TRỊ
// ----------------------------------------------------------------------------
// Chỉ gọi ĐÚNG 1 API: GET /stats — backend đã gom sẵn 6 chỉ số trong 1 lần
// (xem AdminController.getStats). Cách này tốt hơn nhiều so với việc FE tự
// tải hết đơn hàng về rồi tự đếm: ít dữ liệu truyền, tính toán ở nơi có sẵn
// chỉ mục CSDL (COUNT/SUM/GROUP BY của MySQL rất nhanh).
//
// ⭐ TOÁN TỬ `??` (nullish coalescing) trong stats?.totalProducts ?? 0
//   KHÁC với `||`: `??` chỉ thay thế khi giá trị là null/undefined,
//   còn `||` thay thế cả khi giá trị là 0.
//   Ở đây rất quan trọng: doanh thu bằng 0 là số liệu THẬT, phải hiện "0 ₫"
//   chứ không bị hiểu nhầm là "chưa có dữ liệu".
// ============================================================================

// Bảng màu theo trạng thái — CHUỖI PHẢI KHỚP TUYỆT ĐỐI với giá trị trong CSDL.
// Có `|| "bg-gray-100"` làm màu dự phòng khi gặp trạng thái lạ (sai chính tả).
const STATUS_COLOR = {
  "Chờ xác nhận": "bg-yellow-100 text-yellow-800",
  "Đang xử lý":   "bg-blue-100 text-blue-800",
  "Đang giao":    "bg-orange-100 text-orange-800",
  "Đã giao":      "bg-green-100 text-green-800",
  "Đã hủy":       "bg-red-100 text-red-800",
};

function formatVND(n) {
  return Number(n).toLocaleString("vi-VN") + " ₫";
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Lớp chặn thứ 2 (ProtectedRoute đã chặn ở tầng route rồi).
    // Cách viết phòng thủ này lặp lại ở AdminProducts, AdminNews, AdminTypes,
    // OrdersManagerment — nên gom lại thành 1 hook dùng chung cho gọn.
    const role = localStorage.getItem("role");
    if (role === "Customer" || !role) { navigate("/adminLogin"); return; }
    axiosInstance.get("/stats")
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center h-screen bg-gray-100">
      <p className="text-gray-500 text-lg">Đang tải dữ liệu...</p>
    </div>
  );

  const cards = [
    { label: "Sản phẩm",     value: stats?.totalProducts ?? 0, icon: "🍔", bg: "bg-amber-50  border-amber-400" },
    { label: "Khách hàng",   value: stats?.totalUsers     ?? 0, icon: "👥", bg: "bg-blue-50   border-blue-400"  },
    { label: "Đơn hàng",     value: stats?.totalOrders    ?? 0, icon: "📦", bg: "bg-purple-50 border-purple-400"},
    { label: "Doanh thu",    value: formatVND(stats?.totalRevenue ?? 0), icon: "💰", bg: "bg-green-50  border-green-400", wide: true },
  ];

  return (
    <div className="flex-1 bg-white min-h-screen p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 uppercase">📊 Tổng quan</h2>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className={`border rounded-xl p-5 bg-white shadow-sm flex items-center gap-4 ${c.bg}`}>
            <span className="text-3xl">{c.icon}</span>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">{c.label}</p>
              <p className="text-xl font-bold text-gray-800">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by status */}
        <div className="bg-white rounded-xl shadow-sm border border-red-600 p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Đơn hàng theo trạng thái</h3>
          {stats?.ordersByStatus?.length ? (
            <div className="divide-y divide-gray-200">
              {stats.ordersByStatus.map((row) => (
                <div key={row.trangthai} className="flex justify-between items-center py-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLOR[row.trangthai] || "bg-gray-100 text-gray-700"}`}>
                    {row.trangthai}
                  </span>
                  <span className="font-bold text-gray-700">{row.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-400 text-sm">Chưa có đơn hàng nào.</p>}
        </div>

        {/* Recent orders */}
        <div className="bg-white rounded-xl shadow-sm border border-red-600 p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Đơn hàng gần đây</h3>
          {stats?.recentOrders?.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b">
                  <th className="pb-2 text-left">#</th>
                  <th className="pb-2 text-left">Khách</th>
                  <th className="pb-2 text-right">Tổng tiền</th>
                  <th className="pb-2 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.iddonhang} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2 text-gray-500">#{o.iddonhang}</td>
                    <td className="py-2 font-medium">{o.tennguoinhan || "—"}</td>
                    <td className="py-2 text-right text-green-700">{formatVND(o.tongtien)}</td>
                    <td className="py-2 text-right">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLOR[o.trangthai] || "bg-gray-100 text-gray-700"}`}>
                        {o.trangthai}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-gray-400 text-sm">Chưa có đơn hàng nào.</p>}
        </div>
      </div>
    </div>
  );
}
