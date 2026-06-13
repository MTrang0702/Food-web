import axiosInstance from "../../api/axiosConfig";
import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";
import { productImageUrl } from "../../Components/Common/imageUrl";
import { formatCurrencyVND } from "../../Components/Common/finance";
import ProductComments from "../../Components/Product/ProductComments";

const SIZES = [
  { label: "S", extra: 0 },
  { label: "M", extra: 6000 },
  { label: "L", extra: 10000 },
];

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

  const newdata = { ...product, ...DetailProduct };

  const extraPrice = useMemo(() => {
    const sizeExtra = SIZES.find((s) => s.label === size)?.extra || 0;
    const toppingExtra = TOPPINGS.filter((t) =>
      selectedToppings.includes(t.name)
    ).reduce((sum, t) => sum + t.price, 0);
    return sizeExtra + toppingExtra;
  }, [size, selectedToppings]);

  const unitPrice = Number(newdata.giaban) + extraPrice;

  const increment = () => {
    if (quantity < newdata.soluong) setQuantity((prev) => prev + 1);
  };
  const decrement = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  const toggleTopping = (name) =>
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );

  const addToCart = () => {
    addDetailToCart(product, quantity, {
      size,
      toppings: selectedToppings,
      extraPrice,
      note,
    });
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
            <div className="nav-link py-3 px-4 text-highlands-red text-sm flex gap-1">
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
                          ? "text-highlands-red border-highlands-red"
                          : "text-gray-400 border-gray-300 hover:text-highlands-red"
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
                              ? "bg-highlands-red text-white border-highlands-red"
                              : "bg-white border-gray-300 hover:border-highlands-red"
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
                              ? "bg-highlands-tan border-highlands-red text-highlands-red"
                              : "bg-white border-gray-300 hover:border-highlands-red"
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
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-highlands-red/40"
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
                      <span className="quantity-value px-3">{quantity}</span>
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
                          className="flex ml-auto text-white bg-highlands-red border-0 py-2 px-6 focus:outline-none hover:bg-highlands-red2 rounded"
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
