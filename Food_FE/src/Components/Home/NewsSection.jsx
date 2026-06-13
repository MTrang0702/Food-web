import { productImageUrl } from "../../Components/Common/imageUrl";
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";
import { formatDate, formatTime } from "../Common/finance";
import OptimizedImage from "../Common/OptimizedImage";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export default function NewsSection() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get("/Tintuc")
      .then((r) => setData((r.data || []).slice(0, 4)))
      .catch(() => setData([]));
      .finally(() => setLoading(false));
  }, []);

  const show = loading || data.length > 0;
  if (!show) return null;

  const [big, ...rest] = data;

  return (
    <section className="hl-section bg-white">
      <div className="hl-container">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="hl-eyebrow">Tin mới nhất</div>
            <h2 className="hl-title-red mt-1">TIN TỨC & KHUYẾN MÃI</h2>
          </div>
          <NavLink to="/news" className="hl-btn-outline">Xem tất cả →</NavLink>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Big feature */}
          {loading ? (
            <div className="hl-card overflow-hidden block">
              <div className="relative pt-[56%] overflow-hidden bg-highlands-tan/60 animate-pulse" />
              <div className="p-5">
                <div className="h-3 w-36 bg-highlands-tan/60 rounded animate-pulse" />
                <div className="mt-3 h-5 w-4/5 bg-highlands-tan/60 rounded animate-pulse" />
                <div className="mt-2 h-5 w-3/5 bg-highlands-tan/60 rounded animate-pulse" />
              </div>
            </div>
          ) : (
            <NavLink to={`/news/${big?.idTintuc}`} className="group hl-card overflow-hidden block hl-card-hover">
              <div className="relative pt-[56%] overflow-hidden">
                <OptimizedImage
                  src={productImageUrl(big?.hinhanh || "")}
                  alt={big?.name || "Tin tức"}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <div className="text-xs text-highlands-gold2 font-semibold">
                  {formatDate(big?.day)} · {formatTime(big?.hour)}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-highlands-brown line-clamp-2">
                  {big?.name}
                </h3>
              </div>
            </NavLink>
          )}

          {/* Side list */}
          <div className="flex flex-col gap-4">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex gap-4 hl-card overflow-hidden">
                    <div className="w-[40%] shrink-0 relative pt-[30%] bg-highlands-tan/60 animate-pulse" />
                    <div className="py-3 pr-3 flex-1">
                      <div className="h-3 w-24 bg-highlands-tan/60 rounded animate-pulse" />
                      <div className="mt-3 h-4 w-4/5 bg-highlands-tan/60 rounded animate-pulse" />
                      <div className="mt-2 h-4 w-3/5 bg-highlands-tan/60 rounded animate-pulse" />
                    </div>
                  </div>
                ))
              : rest.map((item) => (
                  <NavLink
                    key={item.idTintuc}
                    to={`/news/${item.idTintuc}`}
                    className="group flex gap-4 hl-card hl-card-hover overflow-hidden"
                  >
                    <div className="w-[40%] shrink-0 relative pt-[30%]">
                      <OptimizedImage
                        src={productImageUrl(item.hinhanh)}
                        alt={item.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        loading="lazy"
                      />
                    </div>
                    <div className="py-3 pr-3">
                      <div className="text-[11px] text-highlands-gold2 font-semibold">
                        {formatDate(item.day)} · {formatTime(item.hour)}
                      </div>
                      <div className="mt-1 text-sm font-bold text-highlands-brown line-clamp-3">
                        {item.name}
                      </div>
                    </div>
                  </NavLink>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}
