import React from "react";
import { NavLink } from "react-router-dom";
import { publicImageUrl } from "../Common/imageUrl";

const STORE_IMG = publicImageUrl("/hinhanhquan/ha6.jpg");

export default function StoreCallout() {
  return (
    <section className="max-w-[1920px] mx-auto mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left content */}
        <div className="bg-[#fffbf4]">
          <div className="hl-container py-12 lg:py-16 flex items-center justify-center h-full text-center">
            <div className="max-w-xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-mintra-brown leading-tight">
                Cửa hàng
                <br />
                MINTRA gần bạn
              </h2>
              <p className="mt-3 text-mintra-ink/75 text-sm sm:text-base">
                Bạn ở đâu, có MINTRA ở đó!
              </p>

              <div className="mt-6">
                <NavLink to="/stores" className="hl-btn-outline border-mintra-header text-mintra-header hover:bg-mintra-header hover:text-white">
                  KHÁM PHÁ NGAY
                </NavLink>
              </div>
            </div>
          </div>
        </div>

        {/* Right image */}
        <div className="bg-[#fffbf4]">
          <img
            src={STORE_IMG}
            alt="Hệ thống cửa hàng"
            className="w-full h-[320px] sm:h-[420px] lg:h-full max-h-[520px] lg:max-h-[640px] object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

