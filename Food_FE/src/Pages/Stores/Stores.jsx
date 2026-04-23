import React, { useMemo, useState } from "react";
import { STORES, CITIES } from "./storesData";

export default function Stores() {
  const [city, setCity] = useState("Tất cả");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const keyword = q.trim().toLowerCase();
    return STORES.filter((s) =>
      (city === "Tất cả" || s.city === city) &&
      (!keyword ||
        s.name.toLowerCase().includes(keyword) ||
        s.address.toLowerCase().includes(keyword))
    );
  }, [city, q]);

  return (
    <div>
      
      <section className="hl-section-tight">
        <div className="hl-container">
          {/* Filters */}
          <div className="hl-card p-4 md:p-5 mb-6 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex-1 flex items-center relative">
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm theo tên cửa hàng, địa chỉ..."
                className="hl-input"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {CITIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCity(c)}
                  className={`hl-chip ${city === c ? "hl-chip-active" : ""}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className="text-sm text-highlands-brown/70 mb-4">
            Tìm thấy <span className="font-bold text-highlands-red">{list.length}</span> cửa hàng
          </div>

          {/* List */}
          {list.length === 0 ? (
            <div className="py-16 text-center text-highlands-brown/60">
              Không tìm thấy cửa hàng phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {list.map((s) => (
                <article key={s.id} className="hl-card hl-card-hover overflow-hidden">
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={s.image}
                      alt={s.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 hl-badge bg-white text-highlands-red">
                      {s.city}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-highlands-brown line-clamp-1">{s.name}</h3>
                    <p className="mt-1 text-xs text-highlands-ink/70">📍 {s.address}</p>
                    <p className="mt-1 text-xs text-highlands-ink/70">⏱ {s.hours}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <a href={`tel:${s.phone}`} className="text-xs font-semibold text-highlands-red hover:underline">
                        📞 {s.phone}
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/${encodeURIComponent(s.name + " " + s.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hl-btn-gold hl-btn-sm"
                      >
                        Chỉ đường
                      </a>
                    </div>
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
