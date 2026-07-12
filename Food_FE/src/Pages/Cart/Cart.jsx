import React, { useState } from "react";
import { useCart } from "../../Context/CartContext";
import { formatCurrencyVND } from "../../Components/Common/finance";
import { productImageUrl } from "../../Components/Common/imageUrl";
import axiosInstance from "../../api/axiosConfig";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    diachinhan: "",
    tennguoinhan: "",
    sdtnguoinhan: "",
  });
  const [voucherCode, setVoucherCode] = useState("");
  const [voucher, setVoucher] = useState(null); // {code, giam, mota}
  const [voucherError, setVoucherError] = useState("");
  const [orderError, setOrderError] = useState(""); // thông báo lỗi đặt hàng hiển thị trên form
  const [submitting, setSubmitting] = useState(false);
  const name = localStorage.getItem("Name");

  const solongsanpham = cart.reduce((total, item) => total + item.quantity, 0);
  const tongtien = cart.reduce(
    (acc, item) => acc + item.giaban * item.quantity,
    0
  );
  const giam = voucher ? voucher.giam : 0;
  const thanhtien = Math.max(0, tongtien - giam);

  // Tên hiển thị kèm tùy chọn để lưu vào đơn hàng
  const itemDisplayName = (item) => {
    const opts = [];
    if (item.size) opts.push(`Size ${item.size}`);
    if (item.toppings && item.toppings.length) opts.push(...item.toppings);
    return opts.length ? `${item.tensp} (${opts.join(", ")})` : item.tensp;
  };

  const applyVoucher = async () => {
    setVoucherError("");
    setVoucher(null);
    if (!voucherCode.trim()) return;
    try {
      const res = await axiosInstance.post("/voucher/validate", {
        code: voucherCode,
        tongtien,
      });
      setVoucher(res.data);
    } catch (error) {
      const msg =
        error.response?.data?.error || "Không kiểm tra được mã giảm giá";
      setVoucherError(msg);
    }
  };

  // Bấm "Xác nhận đơn hàng": đã đăng nhập thì mở form điền thông tin,
  // chưa đăng nhập thì sang trang đăng nhập rồi quay lại giỏ hàng để tiếp tục
  const handleConfirm = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/Login", { state: { from: "/cart" } });
      return;
    }
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderError(""); // xoá lỗi cũ trước mỗi lần đặt hàng
    if (
      !formData.diachinhan ||
      !formData.tennguoinhan ||
      !formData.sdtnguoinhan
    ) {
      setOrderError("Bạn cần nhập đầy đủ thông tin nhận hàng.");
      return;
    }
    // Số điện thoại: bắt đầu bằng số 0 và đủ 10 chữ số
    if (!/^0\d{9}$/.test(formData.sdtnguoinhan)) {
      setOrderError("Số điện thoại không hợp lệ (phải gồm 10 chữ số và bắt đầu bằng số 0).");
      return;
    }
    const data = {
      cart: cart.map((item) => ({
        ...item,
        tensp: itemDisplayName(item) + (item.note ? ` — Ghi chú: ${item.note}` : ""),
      })),
      name: name,
      solongsanpham,
      tongtien: thanhtien,
      trangthai: "Chờ xác nhận",
      diachinhan: formData.diachinhan,
      tennguoinhan: formData.tennguoinhan,
      sdtnguoinhan: formData.sdtnguoinhan,
    };
    try {
      setSubmitting(true);
      await axiosInstance.post("/order", data);
      clearCart();
      navigate("/Orders");
    } catch (error) {
      console.error("Error adding order:", error);
      setOrderError(
        error.response?.status === 401
          ? "Bạn cần đăng nhập để đặt hàng."
          : "Đặt hàng thất bại, vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-page py-11">
      <div className="news-wrapper px-[15px] max-w-[1200px] mx-auto">
        <div className="w-full">
          <h2 className="text-2xl font-bold mb-4 text-mintra-brown">
            Giỏ hàng của bạn ({solongsanpham} món)
          </h2>
          {cart.length > 0 ? (
            <>
              <ul className="grid grid-cols-1 gap-4">
                {cart.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center border border-orange-600 bg-white p-4 rounded-md shadow-md"
                  >
                    <img
                      src={productImageUrl(item.hinhanh)}
                      alt={item.tensp}
                      className="w-16 h-16 object-contain rounded-md mr-4 bg-white"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-semibold">{item.tensp}</p>
                          {(item.size || (item.toppings || []).length > 0) && (
                            <p className="text-sm text-red-600">
                              {[
                                item.size ? `Size ${item.size}` : null,
                                ...(item.toppings || []),
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                          {item.note && (
                            <p className="text-xs text-gray-500 italic">
                              Ghi chú: {item.note}
                            </p>
                          )}
                          <p className="text-gray-600 text-base">
                            {formatCurrencyVND(item.giaban.toString())}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <button
                              onClick={() =>
                                updateQuantity(item.key, item.quantity - 1)
                              }
                              className="text-gray-500 border border-gray-300 px-2 py-1 rounded"
                            >
                              -
                            </button>
                            <span className="text-base text-red-600 font-bold">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateQuantity(item.key, item.quantity + 1)
                              }
                              className="text-gray-500 border border-gray-300 px-2 py-1 rounded"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          className="text-orange-600 ml-4 text-xl font-bold"
                          aria-label="Xóa khỏi giỏ"
                        >
                          ×
                        </button>
                      </div>
                      <div className="inline-block border-[.25px] border-[#efefef] w-full"></div>
                      <p className="text-gray-600 text-base">
                        <span className="text-xs">Tổng tiền: </span>
                        {formatCurrencyVND(
                          (item.giaban * item.quantity).toString()
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Mã giảm giá */}
              <div className="mt-6 bg-white border border-orange-600 rounded-md p-4">
                <p className="font-semibold mb-2">Mã giảm giá</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="VD: SWEET10"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md uppercase focus:outline-none focus:ring-2 focus:ring-mintra-red/40"
                  />
                  <button
                    type="button"
                    onClick={applyVoucher}
                    className="font-bold text-orange-600 bg-white border border-orange-600 px-4 py-2 rounded-md shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in"
                  >
                    Áp dụng
                  </button>
                </div>
                {voucher && (
                  <p className="text-green-600 text-sm mt-2">
                    ✓ {voucher.code}: {voucher.mota} (−
                    {formatCurrencyVND(String(voucher.giam))})
                  </p>
                )}
                {voucherError && (
                  <p className="text-red-500 text-sm mt-2">{voucherError}</p>
                )}
              </div>

              {/* Tổng kết */}
              <div className="mt-4 bg-white border border-orange-600 rounded-md p-4 space-y-1">
                <div className="flex justify-between">
                  <span>Tạm tính</span>
                  <span>{formatCurrencyVND(tongtien.toString())}</span>
                </div>
                {giam > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Giảm giá ({voucher.code})</span>
                    <span>−{formatCurrencyVND(giam.toString())}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-red-600 border-t pt-2">
                  <span>Thành tiền</span>
                  <span>{formatCurrencyVND(thanhtien.toString())}</span>
                </div>
              </div>

              <button
                onClick={handleConfirm}
                className="font-bold text-orange-600 bg-white border border-orange-600 px-4 py-2 mt-4 rounded-md shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in"
              >
                Xác nhận đơn hàng
              </button>
            </>
          ) : (
            <p>Giỏ hàng trống</p>
          )}

          {/* Form nhập thông tin người nhận */}
          {showForm && cart.length > 0 && (
            <form onSubmit={handleOrderSubmit} className="mt-4">
              <div className="mb-4">
                <label
                  htmlFor="diachinhan"
                  className="block text-sm font-medium text-gray-700"
                >
                  Địa chỉ nhận hàng
                </label>
                <input
                  type="text"
                  id="diachinhan"
                  name="diachinhan"
                  value={formData.diachinhan}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-mintra-red focus:border-mintra-red sm:text-sm"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="tennguoinhan"
                  className="block text-sm font-medium text-gray-700"
                >
                  Tên người nhận
                </label>
                <input
                  type="text"
                  id="tennguoinhan"
                  name="tennguoinhan"
                  value={formData.tennguoinhan}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-mintra-red focus:border-mintra-red sm:text-sm"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="sdtnguoinhan"
                  className="block text-sm font-medium text-gray-700"
                >
                  Số điện thoại người nhận
                </label>
                <input
                  type="text"
                  id="sdtnguoinhan"
                  name="sdtnguoinhan"
                  value={formData.sdtnguoinhan}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-mintra-red focus:border-mintra-red sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="font-bold text-orange-600 bg-white border border-orange-600 px-4 py-2 rounded-md shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in disabled:opacity-50"
              >
                {submitting ? "Đang đặt hàng..." : "ĐẶT HÀNG"}
              </button>
              {orderError && (
                <p className="text-red-600 text-sm font-medium mt-3">
                  {orderError}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
