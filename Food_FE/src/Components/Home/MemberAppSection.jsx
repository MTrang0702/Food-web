import React from "react";
import { NavLink } from "react-router-dom";
import { publicImageUrl } from "../Common/imageUrl";

const BANNER_URL = publicImageUrl("/hinhanhquan/ha14.jpg");

export default function MemberAppSection() {
  return (
    <section className="max-w-[1920px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Image side */}
        <div className="bg-[#fffbf4]">
          <img
            src={BANNER_URL}
            alt="Đặc quyền thành viên MINTRA"
            className="w-full h-full max-h-[520px] lg:max-h-[640px] object-cover"
            loading="lazy"
          />
        </div>

        {/* Content side */}
        <div className="bg-[#fffbf4]">
          <div className="hl-container py-12 lg:py-16 flex items-center h-full">
            <div className="max-w-xl text-left">
              <h2 className="text-2xl sm:text-3xl font-bold text-mintra-brown">
                Đặc quyền thành viên MINTRA
              </h2>
              <p className="mt-2 text-mintra-ink/75">
                Đặt trước – Lấy ngay, không cần đợi.
              </p>

              <div className="mt-6">
                <NavLink to="/register" className="hl-btn-outline border-mintra-header text-mintra-header hover:bg-mintra-header hover:text-white">
                  ĐĂNG KÝ NGAY
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

