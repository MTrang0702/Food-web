import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { NavLink } from "react-router-dom";
import "swiper/css";
import "swiper/css/pagination";
import { publicImageUrl } from "../Common/imageUrl";

const slides = [
  {
    img: publicImageUrl("/hinhanhquan/ha15.jpg?v=3"),
    alt: "MINTRA Banner 1",
    to: "/list-products",
  },
  {
    img: publicImageUrl("/hinhanhquan/ha7.jpg"),
    alt: "MINTRA Banner 2",
    to: "/list-products",
  },
  {
    img: publicImageUrl("/hinhanhquan/ha9.jpg"),
    alt: "MINTRA Banner 3",
    to: "/list-products",
  },
  {
    img: publicImageUrl("/hinhanhquan/ha10.jpg"),
    alt: "MINTRA Banner 4",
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
                  className="w-full aspect-[2/1] object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </NavLink>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Quick-action strip */}
      <div className="bg-[#efe3d0]">
        <div className="hl-container py-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-mintra-brown">
          {[
            { icon: "🚀", title: "Giao nhanh", desc: "30–45 phút" },
            { icon: "💳", title: "Thanh toán", desc: "Linh hoạt, an toàn" },
            { icon: "🎁", title: "Ưu đãi mỗi tuần", desc: "Dành cho thành viên" },
            { icon: "📞", title: "Hotline 1900 1919", desc: "Tư vấn 7 ngày/tuần" },
          ].map((b) => (
            <div key={b.title} className="flex items-center gap-3 justify-center">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-mintra-brown/10 text-lg">
                {b.icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-black">{b.title}</div>
                <div className="text-xs text-mintra-brown/70">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
