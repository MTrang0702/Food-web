import React, { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";

export default function ListProducts() {
  const [searchParams] = useSearchParams();
  const typeFilter = (searchParams.get("type") || "").trim();

  const money = useMemo(
    () =>
      new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }),
    []
  );

  const sections = useMemo(
    () => [
      {
        key: "Trà",
        title: "TRÀ",
        description:
          "Hương vị tự nhiên, thơm ngon của Trà Việt với phong cách hiện đại tại Highlands Coffee sẽ giúp bạn gợi mở vị giác của bản thân và tận hưởng một cảm giác thật khoan khoái, tươi mới.",
        items: [
          {
            name: "TRÀ SEN VÀNG (CỦ NĂNG)",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TSV_CU_NANG.jpg",
          },
          {
            name: "TRÀ SEN VÀNG (SEN)",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TSV_CU_NANG.jpg",
          },
          {
            name: "TRÀ XANH ĐẬU ĐỎ",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_XANH_DAU_DO.jpg",
          },
          {
            name: "TRÀ THẠCH VẢI",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THACH_VAI_1.jpg",
          },
          {
            name: "TRÀ THẠCH ĐÀO",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THACH_DAO_1.jpg",
          },
          {
            name: "TRÀ THANH ĐÀO",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THANH_DAO.jpg",
          },
        ],
      },
      {
        key: "Cà phê",
        title: "CÀ PHÊ",
        description:
          "Sự kết hợp hoàn hảo giữa hạt cà phê Robusta & Arabica thượng hạng được trồng trên những vùng cao nguyên Việt Nam màu mỡ. Qua những bí quyết rang xay độc đáo, Highlands Coffee giới thiệu những dòng sản phẩm Cà phê mang hương vị đậm đà và tinh tế.",
        items: [
          {
            name: "CARAMEL MACCHIATTO",
            price: 59000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/04_2023/New_product/thumbs/270_crop_HLC_New_logo_5.1_Products__CARAMEL_MACCHIATTO.jpg",
          },
          {
            name: "BẠC XỈU ĐÁ",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_BAC_SIU_1.jpg",
          },
          {
            name: "LATTE",
            price: 59000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_LATTE_DA.jpg",
          },
          {
            name: "CAPPUCCINO",
            price: 59000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CAPPU_DA_1.jpg",
          },
          {
            name: "AMERICANO",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_AMERICANO_DA.jpg",
          },
        ],
      },
      {
        key: "Freeze",
        title: "FREEZE",
        description:
          "Sảng khoái với thức uống đá xay phong cách Việt. Freeze là thức uống đá xay mát lạnh được pha chế từ những nguyên liệu thuần túy của Việt Nam.",
        items: [
          {
            name: "CLASSIC PHIN FREEZE",
            price: 55000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CLASSIC_PHIN_FREEZE.jpg",
          },
          {
            name: "FREEZE TRÀ XANH",
            price: 55000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_TRA_XANH.jpg",
          },
          {
            name: "FREEZE COOKIE & CREAM",
            price: 69000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_COOKIES.jpg",
          },
          {
            name: "FREEZE SOCOLA",
            price: 69000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_CHOCOLATE.jpg",
          },
        ],
      },
      {
        key: "Khác",
        title: "KHÁC",
        description:
          "Đa dạng lựa chọn phù hợp cho mọi khoảnh khắc – từ các món mát lạnh đến những hương vị mới lạ, giúp bạn luôn có trải nghiệm thú vị mỗi lần ghé Highlands.",
        items: [
          {
            name: "TẮC ĐÁ XAY / VIÊN",
            price: 45000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TAC_DA_XAY.jpg",
          },
          {
            name: "TRUYỀN THỐNG 200GR",
            price: 79000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/03_2026/thumbs/270_crop_Truyen_Thong_200g.png",
          },
          {
            name: "MOKA 200GR",
            price: 79000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/03_2026/thumbs/270_crop_Moka_200g.png",
          },
          {
            name: "CULI 200GR",
            price: 79000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/03_2026/thumbs/270_crop_Culi_200g.png",
          },
          {
            name: "BÁNH CROISSANT",
            price: 29000,
            img: "https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CROISAINT.jpg",
          },
        ],
      },
    ],
    []
  );

  // Trang này luôn hiển thị đủ 4 loại (không lọc theo `?type=`).
  const visibleSections = useMemo(() => sections, [sections]);

  const SectionCarousel = ({ title, description, items }) => {
    const scrollerRef = useRef(null);

    const scrollByCards = (dir) => {
      const el = scrollerRef.current;
      if (!el) return;
      const amount = Math.max(260, Math.round(el.clientWidth * 0.85));
      el.scrollBy({ left: dir * amount, behavior: "smooth" });
    };

    return (
      <section className="hl-container py-10 md:py-12">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-highlands-brown">
              {title}
            </h2>
            <p className="mt-2 text-sm md:text-base text-highlands-ink/75 max-w-3xl">
              {description}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              className="h-9 w-9 md:h-10 md:w-10 rounded-md bg-white ring-1 ring-black/10 hover:bg-black/5 transition grid place-items-center"
              aria-label={`Cuộn trái ${title}`}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              className="h-9 w-9 md:h-10 md:w-10 rounded-md bg-white ring-1 ring-black/10 hover:bg-black/5 transition grid place-items-center"
              aria-label={`Cuộn phải ${title}`}
            >
              ›
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="mt-6 flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((it) => (
            <article
              key={it.name}
              className="shrink-0 w-[200px] sm:w-[240px] md:w-[260px] bg-white"
            >
              <div className="group aspect-[4/3] bg-white flex items-center justify-center overflow-hidden border border-highlands-brown/20 rounded-xl shadow-sm">
                <img
                  src={it.img}
                  alt={it.name}
                  className="block max-w-full max-h-full w-auto h-auto object-contain p-4 transition-transform duration-300 ease-out group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <div className="pt-3 text-center">
                <div className="text-sm font-extrabold tracking-wide text-highlands-ink uppercase line-clamp-2 hover:text-highlands-red transition-colors cursor-pointer">
                  {it.name}
                </div>
                <div className="mt-1 text-xs text-highlands-ink/70 font-extrabold">
                  Giá: {money.format(it.price)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  };

  return (
    <main className="pb-10">
      {/* Không hiển thị banner lọc; luôn render tất cả section */}

      {visibleSections.map((s) => (
        <SectionCarousel
          key={s.key}
          title={s.title}
          description={s.description}
          items={s.items}
        />
      ))}
    </main>
  );
}

