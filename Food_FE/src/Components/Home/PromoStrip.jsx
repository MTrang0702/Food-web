import React from "react";
import { NavLink } from "react-router-dom";
import { publicImageUrl } from "../Common/imageUrl";

const promos = [
  {
    title: "NƯỚC NGON THƯỢNG VỊ!",
    to: "/list-products",
    img: publicImageUrl("/hinhanhquan/ha13.jpg"),
  },
  {
    title: "BÁNH NGON NO ĐẦY",
    to: "/list-products",
    img: publicImageUrl("/hinhanhquan/ha5.jpg"),
  },
];

export default function PromoStrip() {
  return (
    <section className="promo-strip hl-section-tight">
      <div className="hl-container">
        <div className="grid gap-5 md:grid-cols-2">
          {promos.map((p, i) => (
            <NavLink
              key={i}
              to={p.to}
              className="thumb group block focus:outline-none focus-visible:ring-2 focus-visible:ring-mintra-gold/70 rounded-2xl"
            >
              <div className="overflow-hidden rounded-2xl shadow-soft ring-1 ring-black/5 bg-[#fffbf4]">
                <div className="relative overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.title}
                    className="w-full h-[320px] sm:h-[360px] md:h-[340px] lg:h-[420px] object-cover transition duration-500 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>

                <div className="bg-[#f7f1e6] py-4 text-center">
                  <div className="text-[12px] sm:text-[13px] font-bold tracking-widest text-mintra-ink uppercase">
                    {p.title}
                  </div>
                </div>
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}
