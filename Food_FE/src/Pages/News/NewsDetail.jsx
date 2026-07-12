import { productImageUrl } from "../../Components/Common/imageUrl";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";
import { formatDate, formatTime } from "../../Components/Common/finance";
import OptimizedImage from "../../Components/Common/OptimizedImage";

export default function NewsDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState(null);
  const [others, setOthers] = useState([]);

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      setLoading(true);
      try {
        // Prefer a detail endpoint if server supports it
        const res = await axiosInstance.get(`/Tintuc/${id}`);
        if (!mounted) return;
        setItem(res.data || null);
      } catch {
        // Fallback: fetch list then find by id
        try {
          const res = await axiosInstance.get("/Tintuc");
          if (!mounted) return;
          const list = Array.isArray(res.data) ? res.data : [];
          const found = list.find((x) => String(x.idTintuc) === String(id)) || null;
          setItem(found);
          setOthers(list.filter((x) => String(x.idTintuc) !== String(id)).slice(0, 10));
        } catch {
          if (!mounted) return;
          setItem(null);
          setOthers([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    run();
    return () => {
      mounted = false;
    };
  }, [id]);

  const heroSrc = useMemo(() => {
    if (!item?.hinhanh) return "";
    return productImageUrl(item.hinhanh);
  }, [item]);

  return (
    <section className="hl-section bg-white">
      <div className="hl-container max-w-[980px]">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="min-h-[40px] md:min-h-[44px] flex items-center">
            {loading ? (
              <div className="h-7 md:h-8 w-[280px] sm:w-[420px] bg-mintra-tan/60 rounded animate-pulse" />
            ) : (
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-black uppercase">
                {item?.name || "Tin tức"}
              </h1>
            )}
          </div>
          <Link to="/news" className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 transition-transform duration-200 hover:-translate-y-0.5 focus:-translate-y-0.5">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            <span>Quay lại</span>
          </Link>
        </div>

        <div className="hl-card overflow-hidden">
          <div className="relative pt-[56%] bg-mintra-tan/30">
            {loading ? (
              <div className="absolute inset-0 bg-mintra-tan/60 animate-pulse" />
            ) : (
              <OptimizedImage
                src={heroSrc}
                alt={item?.name || "Tin tức"}
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
                fetchPriority="high"
              />
            )}
          </div>

          <div className="p-5 md:p-7">
            <div className="min-h-[20px]">
              {loading ? (
                <div className="h-4 w-44 bg-mintra-tan/60 rounded animate-pulse" />
              ) : item ? (
                <div className="text-sm text-mintra-ink/70">
                  {formatDate(item.day)} · {formatTime(item.hour)}
                </div>
              ) : null}
            </div>

            <div className="mt-4 text-mintra-ink/75 text-sm leading-7">
              {/* Backend hiện tại chưa có nội dung bài viết, nên hiển thị thông tin cơ bản */}
              {!loading && item ? (
                <>
                  <p>
                    Bài viết: <span className="font-semibold text-mintra-brown">{item.name}</span>
                  </p>
                  <p className="mt-2">
                    (Nếu bạn có field nội dung như <code>noidung</code>/<code>content</code> trong DB, mình có thể render
                    đầy đủ ở đây.)
                  </p>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="h-4 w-5/6 bg-mintra-tan/60 rounded animate-pulse" />
                  <div className="h-4 w-4/6 bg-mintra-tan/60 rounded animate-pulse" />
                  <div className="h-4 w-3/6 bg-mintra-tan/60 rounded animate-pulse" />
                  <div className="h-4 w-4/6 bg-mintra-tan/60 rounded animate-pulse" />
                  <div className="h-4 w-2/6 bg-mintra-tan/60 rounded animate-pulse" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Others */}
        <div className="mt-10">
          <h2 className="text-lg font-extrabold text-black">CÁC TIN KHÁC</h2>
          <div className="mt-4 space-y-2 min-h-[140px]">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-4 w-full bg-mintra-tan/60 rounded animate-pulse" />
              ))
            ) : others.length > 0 ? (
              others.map((x) => (
                <Link
                  key={x.idTintuc}
                  to={`/news/${x.idTintuc}`}
                  className="block text-sm font-bold text-mintra-ink/80 hover:text-black transition"
                >
                  + {x.name}{" "}
                  <span className="text-[11px] text-mintra-ink/50">
                    ({formatDate(x.day)}, {formatTime(x.hour)})
                  </span>
                </Link>
              ))
            ) : (
              <div className="text-sm text-mintra-ink/50">Chưa có tin khác.</div>
            )}
          </div>
        </div>

        {!loading && !item && (
          <div className="mt-10 text-center text-mintra-ink/60">
            Không tìm thấy tin tức.
          </div>
        )}
      </div>
    </section>
  );
}

