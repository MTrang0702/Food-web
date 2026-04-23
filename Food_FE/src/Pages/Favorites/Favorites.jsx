import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";
import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export default function Favorites() {
  const { items, removeFavorite, clearFavorites } = useFavorites();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (item) => {
    if (!user) {
      navigate("/Login");
      return;
    }
    addToCart({
      idSanPham: item.idSanPham,
      name: item.name,
      gia: item.gia,
      hinhanh: item.hinhanh,
      quantity: 1,
    });
  };

  return (
    <div>
      <section className="hl-hero">
        <div className="hl-container py-14 md:py-20 text-white">
          <div className="hl-eyebrow text-highlands-gold">Yêu thích</div>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold text-highlands-gold">
            SẢN PHẨM BẠN ĐÃ LƯU
          </h1>
          <p className="mt-2 max-w-xl text-white/85">
            Danh sách món ăn yêu thích của bạn – quay lại bất kỳ lúc nào để đặt hàng nhanh.
          </p>
        </div>
      </section>

      <section className="hl-section-tight">
        <div className="hl-container">
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-highlands-brown/70">
              Bạn có <span className="font-bold text-highlands-red">{items.length}</span> sản phẩm yêu thích
            </div>
            {items.length > 0 && (
              <button onClick={clearFavorites} className="text-sm text-highlands-red hover:underline">
                Xoá tất cả
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-20 text-center">
              <div className="text-6xl mb-4">❤️</div>
              <p className="text-highlands-brown/70 mb-4">Bạn chưa có sản phẩm yêu thích nào.</p>
              <NavLink to="/list-products" className="hl-btn-primary hl-btn-lg">
                Khám phá thực đơn
              </NavLink>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {items.map((item) => (
                <article key={item.idSanPham} className="hl-product-card group">
                  <div className="relative overflow-hidden">
                    <NavLink to="/list-products">
                      <img
                        src={`${API_URL}/assets/${item.hinhanh}`}
                        alt={item.name}
                        className="w-full h-44 object-cover group-hover:scale-105 transition duration-500"
                      />
                    </NavLink>
                    <button
                      onClick={() => removeFavorite(item.idSanPham)}
                      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-highlands-red hover:scale-110 transition"
                      title="Bỏ yêu thích"
                    >
                      ♥
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-highlands-brown line-clamp-2 min-h-[48px]">
                      {item.name}
                    </h3>
                    <div className="mt-2 hl-price">
                      {Number(item.gia).toLocaleString("vi-VN")}₫
                    </div>
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="mt-3 w-full hl-btn-primary hl-btn-sm"
                    >
                      Thêm vào giỏ
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
