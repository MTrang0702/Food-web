import React from "react";
import { Link } from "react-router-dom";

const FOOTER_LOGO =
  "https://www.highlandscoffee.com.vn/vnt_upload/weblink/ftlogo.png";
const ICON_FB =
  "https://www.highlandscoffee.com.vn/vnt_upload/File/Image/isoc1.png";
const ICON_IG =
  "https://www.highlandscoffee.com.vn/vnt_upload/File/Image/isoc1.png";
const ICON_TIKTOK =
  "https://www.highlandscoffee.com.vn/vnt_upload/File/Image/isoc4.png";
const ICON_YOUTUBE =
  "https://www.highlandscoffee.com.vn/vnt_upload/File/Image/isoc3.png";

export default function Footer() {
  return (
    <footer className="bg-highlands-red text-white">
      <div className="hl-container py-14 md:py-16 grid gap-10 md:grid-cols-3 items-start">
        {/* Logo + copyright */}
        <div className="flex flex-col items-start">
          <img
            src={FOOTER_LOGO}
            alt="Highlands Coffee"
            className="h-12 w-auto"
            loading="lazy"
          />
          <div className="mt-6 text-xs text-white/70">
            {"\u00A9"} {new Date().getFullYear()} Highlands Coffee. All rights reserved.
          </div>
        </div>

        {/* Links */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <div className="text-xs font-bold tracking-widest uppercase text-white/90">
              {"V\u1ec1 Highlands"}
            </div>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  {"Ngu\u1ed3n g\u1ed1c"}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  {"D\u1ecbch v\u1ee5"}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  {"Ngh\u1ec1 nghi\u1ec7p"}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  {"Li\u00ean h\u1ec7"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-bold tracking-widest uppercase text-white/90">
              {"H\u1ec7 th\u1ed1ng c\u1eeda h\u00e0ng"}
            </div>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li>
                <Link to="/stores" className="hover:text-white transition">
                  {"T\u00ecm c\u1eeda h\u00e0ng g\u1ea7n nh\u1ea5t"}
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition">
                  {"Tin t\u1ee9c"}
                </Link>
              </li>
              <li>
                <Link to="/list-products" className="hover:text-white transition">
                  {"Th\u1ef1c \u0111\u01a1n"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Social */}
        <div>
          <div className="text-xs font-bold tracking-widest uppercase text-white/90">
            {"Theo d\u00f5i ch\u00fang t\u00f4i"}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/15 ring-1 ring-white/15 flex items-center justify-center transition"
            >
              <img
                src={ICON_FB}
                alt=""
                className="h-5 w-5 object-contain"
                loading="lazy"
              />
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/15 ring-1 ring-white/15 flex items-center justify-center transition"
            >
              <img
                src={ICON_IG}
                alt=""
                className="h-5 w-5 object-contain"
                loading="lazy"
              />
            </a>
            <a
              href="https://www.tiktok.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/15 ring-1 ring-white/15 flex items-center justify-center transition"
            >
              <img
                src={ICON_TIKTOK}
                alt=""
                className="h-5 w-5 object-contain"
                loading="lazy"
              />
            </a>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/15 ring-1 ring-white/15 flex items-center justify-center transition"
            >
              <img
                src={ICON_YOUTUBE}
                alt=""
                className="h-5 w-5 object-contain"
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

