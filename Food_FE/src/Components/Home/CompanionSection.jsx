import React from "react";
import { NavLink } from "react-router-dom";
import { publicImageUrl } from "../Common/imageUrl";

const cards = [
  {
    title: "MINTRA REWARDS",
    img: publicImageUrl("/hinhanhquan/ha11.jpg"),
    to: "/register",
  },
  {
    title: "THẺ MINTRA",
    img:publicImageUrl("/hinhanhquan/ha12.jpg"),
    to: "/about",
  },
  {
    title: "CƠ HỘI NGHỀ NGHIỆP",
    img: publicImageUrl("/hinhanhquan/ha12.jpg"),
    to: "/about",
  },
];

export default function CompanionSection() {
  return (
    <section className="itbbinfohh py-10 sm:py-14 bg-white">
      <div className="hl-container">
        <h2 className="text-center text-xl sm:text-2xl font-bold text-mintra-brown">
          Đồng Hành Cùng MINTRA
        </h2>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((c) => (
            <NavLink
              key={c.title}
              to={c.to}
              className="thumb group block focus:outline-none focus-visible:ring-2 focus-visible:ring-mintra-gold/70 rounded-[22px]"
              aria-label={c.title}
            >
              <div className="relative overflow-hidden rounded-[22px] bg-mintra-cream">
                <img
                  src={c.img}
                  alt={c.title}
                  className="w-full h-[300px] sm:h-[340px] md:h-[260px] lg:h-[320px] object-cover transition duration-500 group-hover:scale-[1.02]"
                  loading="lazy"
                />

                {/* arrow */}
                <div className="absolute bottom-4 right-4 h-9 w-9 rounded-full bg-white/85 backdrop-blur flex items-center justify-center text-mintra-brown shadow-sm transition group-hover:bg-white">
                  <span className="text-lg leading-none">→</span>
                </div>
              </div>

              <div className="mt-3 text-center text-[12px] font-bold tracking-widest text-mintra-ink">
                {c.title}
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}

