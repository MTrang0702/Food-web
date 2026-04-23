import React from "react";
import { NavLink } from "react-router-dom";

const cards = [
  {
    title: "HIGHLANDS REWARDS",
    img: "https://www.highlandscoffee.com.vn/vnt_upload/home/505392773_1120548066764868_2724070916068790506_n.jpg",
    to: "/register",
  },
  {
    title: "THẺ HIGHLANDS",
    img: "https://www.highlandscoffee.com.vn/vnt_upload/home/bbimg2.jpg",
    to: "/about",
  },
  {
    title: "CƠ HỘI NGHỀ NGHIỆP",
    img: "https://www.highlandscoffee.com.vn/vnt_upload/home/WEB_Banner.png",
    to: "/about",
  },
];

export default function CompanionSection() {
  return (
    <section className="itbbinfohh py-10 sm:py-14 bg-white">
      <div className="hl-container">
        <h2 className="text-center text-xl sm:text-2xl font-bold text-highlands-brown">
          Đồng Hành Cùng Highlands
        </h2>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((c) => (
            <NavLink
              key={c.title}
              to={c.to}
              className="thumb group block focus:outline-none focus-visible:ring-2 focus-visible:ring-highlands-gold/70 rounded-[22px]"
              aria-label={c.title}
            >
              <div className="relative overflow-hidden rounded-[22px] bg-highlands-cream">
                <img
                  src={c.img}
                  alt={c.title}
                  className="w-full h-[300px] sm:h-[340px] md:h-[260px] lg:h-[320px] object-cover transition duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />

                {/* arrow */}
                <div className="absolute bottom-4 right-4 h-9 w-9 rounded-full bg-white/85 backdrop-blur flex items-center justify-center text-highlands-brown shadow-sm transition group-hover:bg-white">
                  <span className="text-lg leading-none">→</span>
                </div>
              </div>

              <div className="mt-3 text-center text-[12px] font-bold tracking-widest text-highlands-ink">
                {c.title}
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}

