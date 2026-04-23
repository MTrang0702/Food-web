import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { NavLink } from "react-router-dom";
import "swiper/css";
import "swiper/css/pagination";

const slides = [
  {
    img: "https://www.highlandscoffee.com.vn/vnt_upload/weblink/HCO_7820_MATCHA_LAUNCH_DC_MWB_1920X926.jpg",
    alt: "Matcha Launch",
    to: "/list-products",
  },
  {
    img: "https://www.highlandscoffee.com.vn/vnt_upload/weblink/HCO_7821_ESPRESSO_LAUNCH_DC_BANNER_MAIN_WEB_1920x926.jpg",
    alt: "Espresso Launch",
    to: "/list-products",
  },
  {
    img: "https://www.highlandscoffee.com.vn/vnt_upload/weblink/HCO_7801_MISMATCHES_DISCOUNT_FA_MWB_1920x926_1.png",
    alt: "Mismatches Discount",
    to: "/list-products",
  },
  {
    img: "https://www.highlandscoffee.com.vn/vnt_upload/weblink/Untitled_design_2.png",
    alt: "Highlands Banner",
    to: "/list-products",
  },
];

export default function HeroBanner() {
  return (
    <section className="relative">
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop
        className="hl-hero-swiper"
      >
        {slides.map((s, i) => (
          <SwiperSlide key={i}>
            <div className="relative">
              <NavLink to={s.to} className="block">
                <img
                  src={s.img}
                  alt={s.alt}
                  className="w-full h-[420px] sm:h-[520px] md:h-[700px] lg:h-[900px] object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </NavLink>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Quick-action strip */}
      <div className="bg-highlands-red">
        <div className="hl-container py-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-white">
          {[
            { icon: "🚀", title: "Giao nhanh", desc: "30–45 phút" },
            { icon: "💳", title: "Thanh toán", desc: "Linh hoạt, an toàn" },
            { icon: "🎁", title: "Ưu đãi mỗi tuần", desc: "Dành cho thành viên" },
            { icon: "📞", title: "Hotline 1900 1755", desc: "Tư vấn 7 ngày/tuần" },
          ].map((b) => (
            <div key={b.title} className="flex items-center gap-3">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-white/10 text-lg">
                {b.icon}
              </div>
              <div>
                <div className="text-sm font-semibold">{b.title}</div>
                <div className="text-xs text-white/80">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
