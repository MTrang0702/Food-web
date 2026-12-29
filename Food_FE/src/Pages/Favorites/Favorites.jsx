import { productImageUrl } from "../../Components/Common/imageUrl";
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";
import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";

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
    addToCart(item);
  };

  return (
    <div>
      
      <section className="hl-section-tight">
        <div className="hl-container">
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-mintra-brown/70">
              Bạn có <span className="font-bold text-mintra-red">{items.length}</span> sản phẩm yêu thích
            </div>
            {items.length > 0 && (
              <button onClick={clearFavorites} className="text-sm text-mintra-red hover:underline">
                Xoá tất cả
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-20 text-center">
              <NavLink to="/list-products" className="mt-4 rounded-2xl border border-orange-600 bg-white px-4 py-2 text-orange-600 shadow-md transition duration-200 ease-in hover:bg-orange-600 hover:text-white">
                Khám phá thực đơn
              </NavLink>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {items.map((item) => (
                <article key={item.idsp} className="hl-product-card group">
                  <div className="relative overflow-hidden">
                    <NavLink to="/list-products">
                      <img
                        src={productImageUrl(item.hinhanh)}
                        alt={item.tensp}
                        className="w-full h-44 object-cover group-hover:scale-105 transition duration-500"
                      />
                    </NavLink>
                    <button
                      onClick={() => removeFavorite(item.idsp)}
                      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-mintra-red hover:scale-110 transition"
                      title="Bỏ yêu thích"
                    >
                      ♥
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-mintra-brown line-clamp-2 min-h-[48px]">
                      {item.tensp}
                    </h3>
                    <div className="mt-2 hl-price">
                      {Number(item.giaban).toLocaleString("vi-VN")}₫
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
