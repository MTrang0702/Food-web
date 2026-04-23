import React from "react";
import { NavLink } from "react-router-dom";
import { STORES } from "../../Pages/Stores/storesData";

export default function StorePreview() {
  const previewStores = STORES.slice(0, 4);
  return (
    <section className="hl-section bg-highlands-cream">
      <div className="hl-container">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="hl-eyebrow">Hệ thống cửa hàng</div>
            <h2 className="hl-title mt-1">CỬA HÀNG TRÊN TOÀN QUỐC</h2>
            <p className="hl-subtitle max-w-xl mt-2">
              Ghé thăm FoodWeb tại các thành phố lớn – không gian ấm cúng, đội ngũ tận tâm.
            </p>
          </div>
          <NavLink to="/stores" className="hl-btn-outline">
            Xem tất cả →
          </NavLink>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {previewStores.map((s) => (
            <div key={s.id} className="hl-card hl-card-hover overflow-hidden">
              <img src={s.image} alt={s.name} className="w-full h-40 object-cover" />
              <div className="p-4">
                <div className="text-xs text-highlands-gold2 font-semibold uppercase tracking-wider">
                  {s.city}
                </div>
                <div className="mt-1 font-bold text-highlands-brown line-clamp-1">
                  {s.name}
                </div>
                <div className="mt-1 text-xs text-highlands-ink/70 line-clamp-2">
                  📍 {s.address}
                </div>
                <div className="mt-1 text-xs text-highlands-ink/70">
                  ⏱ {s.hours}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
