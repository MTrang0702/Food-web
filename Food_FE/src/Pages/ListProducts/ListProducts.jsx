import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";
import { productImageUrl } from "../../Components/Common/imageUrl";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";

const PRICE_RANGES = [
  { label: "Tất cả mức giá", min: 0, max: Infinity },
  { label: "Dưới 35.000đ", min: 0, max: 35000 },
  { label: "35.000đ – 55.000đ", min: 35000, max: 55000 },
  { label: "Trên 55.000đ", min: 55000, max: Infinity },
];

export default function ListProducts() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState(searchParams.get("type") || "");
  const [priceIdx, setPriceIdx] = useState(0);

  const money = useMemo(
    () =>
      new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }),
    []
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [spRes, typeRes] = await Promise.all([
          axiosInstance.get("/getProduct"),
          axiosInstance.get("/getType"),
        ]);
        setProducts(spRes.data);
        setTypes(typeRes.data);
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const range = PRICE_RANGES[priceIdx];
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.tensp.toLowerCase().includes(q)) return false;
      if (activeType && p.type_name !== activeType) return false;
      const gia = Number(p.giaban);
      return gia >= range.min && gia <= range.max;
    });
  }, [products, search, activeType, priceIdx]);

  const sections = useMemo(() => {
    const byType = new Map();
    filtered.forEach((p) => {
      if (!byType.has(p.type_name)) byType.set(p.type_name, []);
      byType.get(p.type_name).push(p);
    });
    return [...byType.entries()].map(([title, items]) => ({ title, items }));
  }, [filtered]);

  const goDetail = (product) =>
    navigate("/list-products/detail", { state: { product } });

  const ProductCard = ({ p }) => (
    <article className="shrink-0 w-[200px] sm:w-[240px] md:w-[260px] bg-white rounded-xl border border-highlands-tan shadow-sm overflow-hidden flex flex-col">
      <div className="relative group aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
        <img
          src={productImageUrl(p.hinhanh)}
          alt={p.tensp}
          className="block max-w-full max-h-full object-contain p-4 transition-transform duration-300 ease-out group-hover:scale-110 cursor-pointer"
          loading="lazy"
          onClick={() => goDetail(p)}
        />
        <button
          type="button"
          onClick={() => toggleFavorite(p)}
          aria-label="Yêu thích"
          className={`absolute top-2 right-2 h-9 w-9 rounded-full grid place-items-center bg-white/90 shadow transition ${
            isFavorite(p.idsp) ? "text-highlands-red" : "text-gray-400 hover:text-highlands-red"
          }`}
        >
          {isFavorite(p.idsp) ? "♥" : "♡"}
        </button>
      </div>
      <div className="px-3 pb-3 text-center flex-1 flex flex-col">
        <button
          type="button"
          onClick={() => goDetail(p)}
          className="text-sm font-extrabold tracking-wide text-highlands-ink uppercase line-clamp-2 hover:text-highlands-red transition-colors"
        >
          {p.tensp}
        </button>
        <div className="mt-1 text-sm text-highlands-red font-extrabold">
          {money.format(p.giaban)}
        </div>
        <div className="mt-auto pt-2 flex gap-2">
          <button
            type="button"
            onClick={() => goDetail(p)}
            className="flex-1 text-[12px] uppercase border border-highlands-gold2 text-highlands-gold2 rounded-md py-1.5 hover:bg-highlands-red hover:border-highlands-red hover:text-white transition"
          >
            Chi tiết
          </button>
          {p.soluong > 0 ? (
            <button
              type="button"
              onClick={() => addToCart(p)}
              className="flex-1 text-[12px] uppercase bg-highlands-red text-white rounded-md py-1.5 hover:bg-highlands-red2 transition"
            >
              + Giỏ
            </button>
          ) : (
            <span className="flex-1 text-[12px] py-1.5 text-gray-400">Hết hàng</span>
          )}
        </div>
      </div>
    </article>
  );

  const SectionCarousel = ({ title, items }) => {
    const scrollerRef = useRef(null);
    const scrollByCards = (dir) => {
      const el = scrollerRef.current;
      if (!el) return;
      const amount = Math.max(260, Math.round(el.clientWidth * 0.85));
      el.scrollBy({ left: dir * amount, behavior: "smooth" });
    };

    return (
      <section className="py-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-highlands-brown">
            {title}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              className="h-9 w-9 rounded-md bg-white ring-1 ring-black/10 hover:bg-black/5 transition grid place-items-center"
              aria-label={`Cuộn trái ${title}`}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              className="h-9 w-9 rounded-md bg-white ring-1 ring-black/10 hover:bg-black/5 transition grid place-items-center"
              aria-label={`Cuộn phải ${title}`}
            >
              ›
            </button>
          </div>
        </div>
        <div
          ref={scrollerRef}
          className="mt-4 flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((p) => (
            <ProductCard key={p.idsp} p={p} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <main className="pb-10">
      <div className="max-w-[1200px] mx-auto px-[15px] pt-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-highlands-brown">
          THỰC ĐƠN NGỌT NGÀO
        </h1>

        {/* Thanh tìm kiếm + bộ lọc */}
        <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm món ngọt bạn thích..."
            className="flex-1 px-4 py-2.5 rounded-full border border-highlands-tan bg-white focus:outline-none focus:ring-2 focus:ring-highlands-red/40"
          />
          <select
            value={priceIdx}
            onChange={(e) => setPriceIdx(Number(e.target.value))}
            className="px-4 py-2.5 rounded-full border border-highlands-tan bg-white focus:outline-none"
          >
            {PRICE_RANGES.map((r, i) => (
              <option key={r.label} value={i}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Chips danh mục */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveType("")}
            className={`px-4 py-1.5 rounded-full text-sm font-bold border transition ${
              activeType === ""
                ? "bg-highlands-red text-white border-highlands-red"
                : "bg-white text-highlands-ink border-highlands-tan hover:border-highlands-red"
            }`}
          >
            Tất cả
          </button>
          {types.map((t) => (
            <button
              key={t.idType}
              type="button"
              onClick={() =>
                setActiveType(activeType === t.type_name ? "" : t.type_name)
              }
              className={`px-4 py-1.5 rounded-full text-sm font-bold border transition ${
                activeType === t.type_name
                  ? "bg-highlands-red text-white border-highlands-red"
                  : "bg-white text-highlands-ink border-highlands-tan hover:border-highlands-red"
              }`}
            >
              {t.type_name}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-10 text-center">Đang tải thực đơn...</p>
        ) : sections.length === 0 ? (
          <p className="py-10 text-center">
            Không tìm thấy món nào phù hợp. Thử từ khóa hoặc bộ lọc khác nhé!
          </p>
        ) : (
          sections.map((s) => (
            <SectionCarousel key={s.title} title={s.title} items={s.items} />
          ))
        )}
      </div>
    </main>
  );
}
