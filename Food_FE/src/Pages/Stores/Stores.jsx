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
          <div className="hl-card p-4 md:p-5 mb-6 flex flex-col gap-3 md:flex-row md:items-center border border-gray-200">
            <div className="flex-1 flex items-center relative">
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm theo tên cửa hàng, địa chỉ..."
                className="hl-input ring-orange-600 transition hover:ring-orange-600 focus:ring-orange-600 focus:shadow-lg focus:-translate-y-0.5"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {CITIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCity(c)}
                  className={`hl-chip ring-orange-600 hover:bg-orange-600 hover:text-white hover:ring-orange-600 focus:ring-offset-0 focus:ring-orange-600 ${
                    city === c ? "bg-orange-600 text-white" : "text-black"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className="text-sm text-mintra-brown/70 mb-4">
            Tìm thấy <span className="font-bold text-mintra-red">{list.length}</span> cửa hàng
          </div>

          {/* List */}
          {list.length === 0 ? (
            <div className="py-16 text-center text-mintra-brown/60">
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
                    <span className="absolute top-2 left-2 hl-badge bg-white text-mintra-red">
                      {s.city}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-mintra-brown line-clamp-1">{s.name}</h3>
                    <p className="mt-1 text-xs text-mintra-ink/70">📍 {s.address}</p>
                    <p className="mt-1 text-xs text-mintra-ink/70">⏱ {s.hours}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <a href={`tel:${s.phone}`} className="group inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                        <svg
                          className="h-3.5 w-3.5 shrink-0"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden
                        >
                          <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.21z" />
                        </svg>
                        <span className="group-hover:underline">{s.phone}</span>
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
