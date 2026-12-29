import axiosInstance from "../../api/axiosConfig";
import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";
import { productImageUrl } from "../../Components/Common/imageUrl";
import { formatCurrencyVND } from "../../Components/Common/finance";
import ProductComments from "../../Components/Product/ProductComments";


// ============================================================================
// ProductDetail.jsx — ⭐ TRANG CHI TIẾT SẢN PHẨM (chọn size / topping / ghi chú)
// ----------------------------------------------------------------------------
// ⭐ CÁCH LẤY DỮ LIỆU: TRỘN 2 NGUỒN
//   Nguồn 1 — `location.state.product` : do trang danh sách truyền sang qua
//              navigate("/list-products/detail", { state: { product } })
//              Chứa: idsp, tensp, giaban, hinhanh, soluong, type_name
//   Nguồn 2 — API /getDetailProduct    : chứa motasanpham, thuonghieu
//   Trộn lại:  const newdata = { ...product, ...DetailProduct }
//              (thuộc tính trùng thì nguồn 2 ghi đè nguồn 1)
//
//   ƯU ĐIỂM: hiện được tên/giá/ảnh NGAY, không phải chờ API → cảm giác nhanh.
//   ⚠️ NHƯỢC ĐIỂM NGHIÊM TRỌNG: F5 hoặc dán link trực tiếp thì
//      location.state = null → dòng `const { product } = location.state`
//      NÉM LỖI và TRANG TRẮNG HOÀN TOÀN. Link cũng không chia sẻ được.
//      HƯỚNG SỬA: đổi route thành /list-products/detail/:idsp rồi lấy id từ
//      useParams(), gọi API lấy đủ dữ liệu (dùng state chỉ như bộ đệm tăng tốc).
//
// ⚠️ BẢNG GIÁ SIZE & TOPPING ĐANG HARD-CODE trong file này, KHÔNG nằm trong CSDL.
//    Muốn đổi giá topping phải sửa code và build lại. Đồng thời Admin không có
//    màn hình nào quản lý được. Hướng phát triển: tạo bảng Size/Topping trong DB.
// ============================================================================

// Bảng phụ phí theo size (cộng thêm vào giá gốc)
const SIZES = [
  { label: "S", extra: 0 }, // size nhỏ: không phụ phí
  { label: "M", extra: 6000 },
  { label: "L", extra: 10000 },
];

// Bảng topping, chọn được NHIỀU cái cùng lúc (cộng dồn phụ phí)
const TOPPINGS = [
  { name: "Trân châu đường đen", price: 8000 },
  { name: "Thạch trái cây", price: 6000 },
  { name: "Kem cheese", price: 10000 },
  { name: "Sốt caramel", price: 5000 },
  { name: "Kem tươi", price: 7000 },
];

const ProductDetail = () => {
  const [DetailProduct, setDetail] = useState();
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("S");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);
  const location = useLocation();
  const { addDetailToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  // ⚠️ Không có `?.` -> vào thẳng URL (state = null) sẽ NÉM LỖI, trắng trang.
  //    Sửa tối thiểu: const product = location.state?.product;
  //                   if (!product) return <Navigate to="/list-products" />;
  const { product } = location.state;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get("/getDetailProduct", {
          params: { idsp: product.idsp },
        });
        setDetail(response.data[0]);
      } catch (err) {
        console.error("Lỗi tải chi tiết sản phẩm:", err);
      }
    };
    fetchData();
  }, [product.idsp]);

  // ⭐ TRỘN 2 NGUỒN DỮ LIỆU bằng spread operator.
  // Thứ tự quan trọng: DetailProduct ĐỨNG SAU nên nếu trùng khóa sẽ ghi đè.
  const newdata = { ...product, ...DetailProduct };

  // ==========================================================================
  // ⭐ TÍNH PHỤ PHÍ (extraPrice) = phụ phí size + tổng phụ phí các topping
  // --------------------------------------------------------------------------
  // Ví dụ: Trà Sữa Matcha 49.000 + size L (10.000) + Kem cheese (10.000)
  //        + Trân châu (8.000)  →  extraPrice = 28.000
  //        →  unitPrice = 49.000 + 28.000 = 77.000đ / ly
  //
  // useMemo: chỉ tính lại KHI `size` hoặc `selectedToppings` thay đổi.
  // Gõ ghi chú hay bấm tăng số lượng thì KHÔNG tính lại (tiết kiệm, tránh
  // chạy .find + .filter + .reduce vô ích ở mỗi lần render).
  //
  // `?.extra || 0` : phòng khi size không khớp phần tử nào -> tránh lỗi undefined.
  // ==========================================================================
  const extraPrice = useMemo(() => {
    const sizeExtra = SIZES.find((s) => s.label === size)?.extra || 0;
    const toppingExtra = TOPPINGS.filter((t) =>
      selectedToppings.includes(t.name)
    ).reduce((sum, t) => sum + t.price, 0);
    return sizeExtra + toppingExtra;
  }, [size, selectedToppings]);

  // Đơn giá thực tế của 1 ly với tùy chọn hiện tại.
  // Giá trị này được đẩy vào giỏ dưới dạng `giaban` (xem CartContext.addItem).
  const unitPrice = Number(newdata.giaban) + extraPrice;

  const increment = () => {
    if (quantity < newdata.soluong) setQuantity((prev) => prev + 1);
  };
  const decrement = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  // Bật/tắt 1 topping: đã chọn thì bỏ ra, chưa chọn thì thêm vào.
  // Luôn tạo MẢNG MỚI (filter / spread) chứ không push vào mảng cũ —
  // React chỉ nhận ra thay đổi khi tham chiếu mảng khác đi (tính bất biến).
  const toggleTopping = (name) =>
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );

  // ⭐ THÊM VÀO GIỎ kèm TOÀN BỘ tùy chọn.
  // CartContext.addItem sẽ dùng {size, toppings} để sinh khóa tổ hợp (buildKey),
  // và dùng extraPrice để tính `giaban` cuối cùng của dòng giỏ hàng.
  const addToCart = () => {
    addDetailToCart(product, quantity, {
      size,
      toppings: selectedToppings,
      extraPrice,
      note,
    });
    // Phản hồi thị giác: hiện "✓ Đã thêm vào giỏ" rồi tự ẩn sau 2 giây.
    // ⚠️ setTimeout không được dọn (clearTimeout) khi component unmount ->
    //    React có thể cảnh báo cập nhật state trên component đã bị gỡ.
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="list-product py-11">
      <div className="news-wrapper px-[15px] max-w-[1200px] mx-auto">
        <div className="w-full">
          <div className="mid-title mb-5 w-auto relative">
            <h1 className="text-[45px] leading-[55px] font-bold text-left text-[#5d4037]">
              SẢN PHẨM CHI TIẾT
            </h1>
          </div>
          <section className="text-gray-700 body-font overflow-hidden bg-white rounded-xl">
            <div className="nav-link py-3 px-4 text-mintra-red text-sm flex gap-1">
              <NavLink to="/list-products">Thực đơn</NavLink>
              <p className="text-black">\ {newdata.tensp}</p>
            </div>
            <div className="container py-5 mx-auto px-4">
              <div className="mx-auto flex flex-wrap">
                <img
                  alt={newdata.tensp}
                  className="lg:w-1/2 w-full object-contain object-center rounded border border-gray-200 max-h-[480px] bg-white"
                  src={productImageUrl(newdata.hinhanh)}
                />
                <div className="lg:w-1/2 w-full lg:pl-10 lg:py-6 mt-6 lg:mt-0">
                  <h2 className="text-sm title-font text-gray-500 tracking-widest">
                    {newdata.thuonghieu}
                  </h2>

                  <div className="flex items-center mb-4 gap-3">
                    <h1 className="text-gray-900 text-3xl title-font font-medium">
                      {newdata.tensp}
                    </h1>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product)}
                      aria-label="Yêu thích"
                      className={`h-10 w-10 rounded-full grid place-items-center border transition text-xl ${
                        isFavorite(product.idsp)
                          ? "text-mintra-header border-mintra-header"
                          : "text-gray-400 border-gray-300 hover:text-mintra-header"
                      }`}
                    >
                      {isFavorite(product.idsp) ? "♥" : "♡"}
                    </button>
                  </div>

                  <p className="leading-relaxed">
                    {newdata.motasanpham ||
                      "Món ngọt được chuẩn bị tươi mỗi ngày từ nguyên liệu chọn lọc."}
                  </p>

                  {/* Chọn size */}
                  <div className="mt-6">
                    <span className="font-semibold text-sm">Chọn size</span>
                    <div className="flex gap-2 mt-2">
                      {SIZES.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() => setSize(s.label)}
                          className={`px-4 py-2 rounded-lg border text-sm font-bold transition ${
                            size === s.label
                              ? "bg-mintra-red text-white border-mintra-red"
                              : "bg-white border-gray-300 hover:border-mintra-red"
                          }`}
                        >
                          {s.label}
                          {s.extra > 0 && (
                            <span className="block text-[10px] font-normal">
                              +{(s.extra / 1000).toFixed(0)}k
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chọn topping */}
                  <div className="mt-4">
                    <span className="font-semibold text-sm">
                      Topping (tùy chọn)
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {TOPPINGS.map((t) => (
                        <button
                          key={t.name}
                          type="button"
                          onClick={() => toggleTopping(t.name)}
                          className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition ${
                            selectedToppings.includes(t.name)
                              ? "bg-mintra-tan border-mintra-red text-mintra-red"
                              : "bg-white border-gray-300 hover:border-mintra-red"
                          }`}
                        >
                          {t.name} +{(t.price / 1000).toFixed(0)}k
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ghi chú */}
                  <div className="mt-4">
                    <label className="font-semibold text-sm" htmlFor="note">
                      Ghi chú cho cửa hàng
                    </label>
                    <textarea
                      id="note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder="VD: Ít đường, ít đá, giao giờ trưa..."
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-mintra-red/40"
                    />
                  </div>

                  {/* Số lượng */}
                  <div className="flex mt-6 items-center pb-5 border-b-2 border-gray-200 mb-5">
                    <span className="mr-3">Số lượng</span>
                    <div className="quantity-control flex items-center">
                      <button
                        className="quantity-button rounded-l-md bg-gray-200 hover:bg-gray-300 px-3 py-1"
                        onClick={decrement}
                      >
                        -
                      </button>
                      <span className="quantity-value px-3 text-red-600 font-bold">{quantity}</span>
                      <button
                        className="quantity-button rounded-r-md bg-gray-200 hover:bg-gray-300 px-3 py-1"
                        onClick={increment}
                      >
                        +
                      </button>
                    </div>
                    <span className="ml-4 text-sm text-gray-500">
                      {newdata.soluong} sản phẩm có sẵn
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="title-font font-medium text-2xl text-gray-900">
                      {formatCurrencyVND(String(unitPrice * quantity))}
                    </span>
                    <div className="flex gap-2 items-center">
                      {added && (
                        <span className="text-green-600 text-sm font-semibold">
                          ✓ Đã thêm vào giỏ
                        </span>
                      )}
                      {newdata.soluong === 0 ? (
                        <p>Tạm thời hết hàng</p>
                      ) : (
                        <button
                          onClick={addToCart}
                          className="flex ml-auto text-white bg-mintra-red border-0 py-2 px-6 focus:outline-none hover:bg-mintra-red2 rounded"
                        >
                          Thêm vào giỏ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bình luận / Đánh giá sản phẩm */}
      <ProductComments idsp={product.idsp} />
    </div>
  );
};

export default ProductDetail;
