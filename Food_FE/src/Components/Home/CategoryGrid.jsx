import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";

const ICONS = {
  "Đồ uống": "☕",
  "Bánh & Snack": "🥐",
  "Món chính": "🍜",
  "Tráng miệng": "🍰",
  "Cà phê": "☕",
  "Trà": "🍵",
  "Freeze": "🧋",
  "Khác": "🍽️",
};

export default function CategoryGrid() {
  const [types, setTypes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get("/getType")
      .then((r) => setTypes(r.data || []))
      .catch(() => setTypes([]));
  }, []);

  const openList = (type) =>
    navigate(`/list-products${type ? `?type=${encodeURIComponent(type)}` : ""}`);

  return (
    <section className="hl-section-tight">
      <div className="hl-container">
        <div className="text-center mb-8">
          <div className="hl-eyebrow">Danh mục nổi bật</div>
          <h2 className="hl-title-red mt-1">KHÁM PHÁ THỰC ĐƠN</h2>
          <p className="hl-subtitle max-w-xl mx-auto mt-2">
            Lựa chọn thoả thích từ những hương vị yêu thích – từ cà phê tinh tế đến bánh ngọt & món chính.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <button
            onClick={() => openList("")}
            className="hl-card hl-card-hover p-5 text-left"
          >
            <div className="text-3xl">🛎️</div>
            <div className="mt-2 font-bold text-highlands-brown">Tất cả món</div>
            <div className="text-xs text-highlands-ink/60">Xem toàn bộ thực đơn</div>
          </button>
          {types.map((t) => (
            <button
              key={t.idType}
              onClick={() => openList(t.type_name)}
              className="hl-card hl-card-hover p-5 text-left"
            >
              <div className="text-3xl">{ICONS[t.type_name] || "🍽️"}</div>
              <div className="mt-2 font-bold text-highlands-brown">{t.type_name}</div>
              <div className="text-xs text-highlands-ink/60">Xem mục {t.type_name.toLowerCase()}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
