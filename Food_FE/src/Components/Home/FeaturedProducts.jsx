import { productImageUrl } from "../../Components/Common/imageUrl";
import React, { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";
import { formatCurrencyVND } from "../Common/finance";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../Favorites/FavoritesContext";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export default function FeaturedProducts() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    axiosInstance.get("/getProduct")
      .then((r) => setData(Array.isArray(r.data) ? r.data : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  // Ưu tiên món còn hàng, lấy 8 món đầu
  const featured = [...data]
    .sort((a, b) => (b.soluong || 0) - (a.soluong || 0))
    .slice(0, 8);

  const onBuy = (p) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/Login");
      return;
    }
    addToCart(p);
  };

  return (
    <section className="hl-section bg-white">
      <div className="hl-container">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="hl-eyebrow">Món ngon được yêu thích</div>
            <h2 className="hl-title-red mt-1">SẢN PHẨM NỔI BẬT</h2>
          </div>
          <NavLink to="/list-products" className="hl-btn-outline">
            Xem tất cả →
          </NavLink>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="hl-card p-4 animate-pulse">
                <div className="aspect-[4/3] bg-highlands-tan/60 rounded-xl" />
                <div className="h-4 mt-3 bg-highlands-tan/60 rounded w-3/4" />
                <div className="h-4 mt-2 bg-highlands-tan/60 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-10 text-highlands-brown/70">
            Chưa có sản phẩm nào.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featured.map((p, idx) => (
              <article key={p.idsp} className="hl-product-card">
                <div
                  className="cursor-pointer relative aspect-[4/3] overflow-hidden"
                  onClick={() => navigate("/list-products/detail", { state: { product: p } })}
                >
                  <img
                    src={productImageUrl(p.hinhanh)}
                    alt={p.tensp}
                    className="hl-product-img h-full w-full"
                    onError={(e) => { e.currentTarget.src = "/highlandWhiteLogo.png"; }}
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    {idx < 3 && <span className="hl-badge-hot">HOT</span>}
                    {p.soluong === 0 && <span className="hl-badge-out">Hết hàng</span>}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(p); }}
                    aria-label="favorite"
                    className={`absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 text-sm shadow ring-1 ring-black/5 transition hover:scale-110 ${
                      isFavorite(p.idsp) ? "text-highlands-red" : "text-highlands-brown/60"
                    }`}
                  >
                    {isFavorite(p.idsp) ? "♥" : "♡"}
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm text-highlands-ink line-clamp-2 h-10">
                    {p.tensp}
                  </h3>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="hl-price">{formatCurrencyVND(p.giaban)}</span>
                    {p.type_name && (
                      <span className="text-[11px] text-highlands-brown/70 bg-highlands-cream rounded-full px-2 py-0.5">
                        {p.type_name}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onBuy(p)}
                    disabled={p.soluong === 0}
                    className="mt-3 w-full hl-btn-primary hl-btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {p.soluong === 0 ? "Hết hàng" : "+ Thêm vào giỏ"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
