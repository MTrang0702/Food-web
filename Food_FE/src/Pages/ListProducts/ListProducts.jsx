import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";
import { productImageUrl } from "../../Components/Common/imageUrl";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";

// ============================================================================
// ListProducts.jsx — TRANG THỰC ĐƠN (danh sách + tìm kiếm + lọc + gom nhóm)
// ----------------------------------------------------------------------------
// ⭐ ĐẶC ĐIỂM KIẾN TRÚC: LỌC HOÀN TOÀN Ở PHÍA CLIENT.
//   Tải TẤT CẢ sản phẩm 1 lần khi mở trang, sau đó mọi thao tác tìm kiếm/lọc
//   đều xử lý trên mảng có sẵn trong bộ nhớ — KHÔNG gọi lại server.
//     ƯU  : phản hồi tức thì, không có độ trễ mạng, backend nhẹ
//     NHƯỢC: không phù hợp khi có hàng nghìn sản phẩm (tải nặng lần đầu).
//            Lúc đó phải chuyển sang lọc + phân trang phía server.
//
// ⭐ CHUỖI XỬ LÝ DỮ LIỆU 3 BƯỚC (đọc theo thứ tự useMemo trong file):
//     products (toàn bộ)
//        │ .filter()  ← tìm theo tên + lọc danh mục + lọc khoảng giá
//        ▼
//     filtered
//        │ .reduce() bằng Map  ← gom nhóm theo type_name
//        ▼
//     sections  →  mỗi nhóm vẽ thành 1 carousel cuộn ngang
//
//   Cả 2 bước đều bọc useMemo: chỉ tính lại khi ĐÚNG các phụ thuộc đổi,
//   tránh chạy lại vô ích ở mỗi lần gõ phím hay hover chuột.
// ============================================================================

// Các khoảng giá lọc sẵn. Dùng Infinity cho cận trên "không giới hạn"
// -> phép so sánh `gia <= Infinity` luôn đúng, khỏi phải viết trường hợp riêng.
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
  // Đọc ?type=... từ URL để lọc sẵn danh mục.
  // Nhờ vậy trang chủ (CategoryGrid) có thể dẫn thẳng tới
  // /list-products?type=Bánh ngọt và trang này tự lọc đúng nhóm.
  const [activeType, setActiveType] = useState(searchParams.get("type") || "");
  const [priceIdx, setPriceIdx] = useState(0);
  const [priceOpen, setPriceOpen] = useState(false);
  const priceRef = useRef(null);

  // ⭐ MẪU "CLICK OUTSIDE" — đóng dropdown khi bấm ra ngoài vùng của nó.
  //   priceRef trỏ tới thẻ div bao ngoài dropdown.
  //   .contains(e.target) kiểm tra điểm vừa bấm có nằm TRONG vùng đó không;
  //   nếu KHÔNG thì đóng. Đây là kỹ thuật chuẩn cho mọi menu/popup tự tạo,
  //   được dùng lại y hệt ở AddProduct.jsx và UpdateProduct.jsx.
  //   Nhớ gỡ listener trong hàm cleanup để không rò rỉ bộ nhớ.
  // Đóng dropdown mức giá khi bấm ra ngoài
  useEffect(() => {
    const onClickOutside = (e) => {
      if (priceRef.current && !priceRef.current.contains(e.target)) {
        setPriceOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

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
        // ⭐ Promise.all: gọi 2 API SONG SONG thay vì tuần tự.
        // Nếu await lần lượt sẽ mất (t1 + t2); song song chỉ mất max(t1, t2).
        const [spRes, typeRes] = await Promise.all([
          axiosInstance.get("/getProduct"), // danh sách sản phẩm
          axiosInstance.get("/getType"), // danh mục để vẽ chip lọc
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

  // ==========================================================================
  // BƯỚC 1 — LỌC: áp 3 tiêu chí ĐỒNG THỜI (quan hệ VÀ, không phải HOẶC)
  // --------------------------------------------------------------------------
  //   ① Từ khóa tìm kiếm : so khớp GẦN ĐÚNG, KHÔNG phân biệt hoa/thường
  //                        (cả 2 vế đều .toLowerCase() rồi .includes())
  //   ② Danh mục          : so khớp CHÍNH XÁC type_name (chip đang chọn)
  //   ③ Khoảng giá        : min ≤ giaban ≤ max
  //
  // Dùng "early return false" cho từng tiêu chí -> đọc dễ hơn viết một biểu
  // thức && dài dằng dặc.
  //
  // ⚠️ Tìm kiếm chưa bỏ dấu tiếng Việt: gõ "tra sua" KHÔNG ra "Trà Sữa".
  //    Cải tiến: normalize("NFD").replace(/[̀-ͯ]/g, "") ở cả 2 vế.
  // ==========================================================================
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

  // ==========================================================================
  // BƯỚC 2 — GOM NHÓM THEO DANH MỤC (group by), dùng cấu trúc Map
  // --------------------------------------------------------------------------
  // Vì sao dùng Map mà không dùng object thường {}?
  //   - Map GIỮ NGUYÊN THỨ TỰ CHÈN -> danh mục hiện đúng thứ tự sản phẩm trả về
  //   - Khóa là chuỗi tiếng Việt có dấu, Map xử lý an toàn hơn object
  //
  // Biến đổi:  [{tensp, type_name}, ...]
  //         →  Map { "Trà & Trà sữa" => [...], "Bánh ngọt" => [...] }
  //         →  [{title:"Trà & Trà sữa", items:[...]}, ...]
  // Mỗi phần tử cuối cùng được vẽ thành 1 <SectionCarousel> cuộn ngang.
  // ==========================================================================
  const sections = useMemo(() => {
    const byType = new Map();
    filtered.forEach((p) => {
      if (!byType.has(p.type_name)) byType.set(p.type_name, []);
      byType.get(p.type_name).push(p);
    });
    // [...map.entries()] trải Map thành mảng [khóa, giá trị] rồi đổi tên trường
    return [...byType.entries()].map(([title, items]) => ({ title, items }));
  }, [filtered]);

  // ⭐ Điều hướng sang trang chi tiết, ĐÍNH KÈM cả object sản phẩm qua `state`.
  //   Nhờ vậy ProductDetail hiện được tên/giá/ảnh ngay mà không cần chờ API.
  //   (Nhưng cũng chính là nguyên nhân F5 bị trắng trang — xem ProductDetail.jsx.)
  const goDetail = (product) =>
    navigate("/list-products/detail", { state: { product } });

  const ProductCard = ({ p }) => (
    <article className="shrink-0 w-[200px] sm:w-[240px] md:w-[260px] bg-white rounded-xl border border-orange-600 shadow-sm overflow-hidden flex flex-col transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative group aspect-[4/3] bg-white flex items-center justify-center overflow-hidden">
        <img
          src={productImageUrl(p.hinhanh)}
          alt={p.tensp}
          className="block max-w-full max-h-full object-contain p-4 transition-transform duration-300 ease-out group-hover:scale-110 cursor-pointer"
          loading="lazy"
          onClick={() => goDetail(p)}
        />
        {p.soluong > 0 && p.soluong <= 5 && (
          <div className="absolute top-2 left-2 pointer-events-none">
            <span className="bg-orange-500 text-white text-[11px] font-bold uppercase px-2 py-1 rounded-md shadow">
              Chỉ còn {p.soluong}
            </span>
          </div>
        )}  
        <button
          type="button"
          onClick={() => toggleFavorite(p)}
          aria-label="Yêu thích"
          className={`absolute top-2 right-2 h-9 w-9 rounded-full grid place-items-center bg-white/90 shadow transition ${
            isFavorite(p.idsp) ? "text-mintra-header" : "text-gray-400 hover:text-mintra-header"
          }`}
        >
          {isFavorite(p.idsp) ? "♥" : "♡"}
        </button>
      </div>
      <div className="px-3 pb-3 text-center flex-1 flex flex-col">
        <button
          type="button"
          onClick={() => goDetail(p)}
          className="text-sm font-extrabold tracking-wide text-mintra-ink uppercase line-clamp-2 hover:text-mintra-red transition-colors"
        >
          {p.tensp}
        </button>
        <div className="mt-1 text-sm text-red-600 font-extrabold">
          {money.format(p.giaban)}
        </div>
        <div className="mt-auto pt-2 flex gap-2">
          <button
            type="button"
            onClick={() => goDetail(p)}
            className="flex-1 text-[12px] uppercase rounded-md text-mintra-header bg-white border border-mintra-header py-1.5 hover:text-white hover:bg-mintra-header hover:border-mintra-header transition duration-200 ease-in"
          >
            Chi tiết
          </button>
          {p.soluong > 0 ? (
            <button
              type="button"
              onClick={() => addToCart(p)}
              className="flex-1 text-[12px] uppercase rounded-md text-mintra-header bg-white border border-mintra-header py-1.5 hover:text-white hover:bg-mintra-header hover:border-mintra-header transition duration-200 ease-in"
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
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-mintra-brown">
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
        <h1 className="text-3xl md:text-4xl font-extrabold text-mintra-brown">
          THỰC ĐƠN NGỌT NGÀO
        </h1>

        {/* Thanh tìm kiếm + bộ lọc */}
        <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm món ngọt bạn thích..."
            className="flex-1 px-4 py-2.5 rounded-full border border-orange-600 bg-white focus:outline-none focus:ring-2 focus:ring-orange-600/30"
          />
          {/* Dropdown mức giá tùy chỉnh để kiểm soát màu khi di chuột */}
          <div ref={priceRef} className="relative">
            <button
              type="button"
              onClick={() => setPriceOpen((v) => !v)}
              className="w-full md:w-56 flex items-center justify-between gap-3 px-4 py-2.5 rounded-full border border-orange-600 bg-white font-bold text-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/40"
            >
              <span>{PRICE_RANGES[priceIdx].label}</span>
              <svg
                className={`h-4 w-4 shrink-0 transition-transform ${priceOpen ? "rotate-180" : ""}`}
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M6 8l4 4 4-4" />
              </svg>
            </button>

            {priceOpen && (
              <ul className="absolute z-20 mt-1 right-0 w-full md:w-56 rounded-xl border border-orange-600 bg-white shadow-lg overflow-hidden divide-y divide-orange-600/15">
                {PRICE_RANGES.map((r, i) => (
                  <li key={r.label}>
                    <button
                      type="button"
                      onClick={() => {
                        setPriceIdx(i);
                        setPriceOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 font-bold transition-colors hover:bg-orange-600 hover:text-white ${
                        i === priceIdx
                          ? "bg-orange-600/10 text-orange-600"
                          : "text-mintra-ink"
                      }`}
                    >
                      {r.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Chips danh mục */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveType("")}
            className={`px-4 py-1.5 rounded-full text-sm font-bold border transition ${
              activeType === ""
                ? "bg-mintra-header text-white border-mintra-header"
                : "bg-white text-mintra-ink border-mintra-header hover:bg-mintra-header hover:text-white"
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
                  ? "bg-mintra-header text-white border-mintra-header"
                  : "bg-white text-mintra-ink border-mintra-header hover:bg-mintra-header hover:text-white"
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
