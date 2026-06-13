import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";

// Hiển thị dãy sao (đặc/rỗng)
const Stars = ({ value = 0, size = "text-base" }) => (
  <span className={`${size} text-highlands-gold2 leading-none`}>
    {"★★★★★".slice(0, value)}
    <span className="text-gray-300">{"★★★★★".slice(value)}</span>
  </span>
);

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export default function ProductComments({ idsp }) {
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noidung, setNoidung] = useState("");
  const [sao, setSao] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const myId = Number(localStorage.getItem("idnguoidung")) || null;

  const fetchComments = async () => {
    try {
      const res = await axiosInstance.get(`/comments/${idsp}`);
      setComments(res.data);
    } catch (err) {
      console.error("Lỗi tải bình luận:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsp]);

  const avg =
    comments.length > 0
      ? Math.round(
          (comments.reduce((s, c) => s + c.sao, 0) / comments.length) * 10
        ) / 10
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!noidung.trim()) {
      setError("Vui lòng nhập nội dung bình luận");
      return;
    }
    try {
      setSubmitting(true);
      const res = await axiosInstance.post(`/comments/${idsp}`, {
        noidung,
        sao,
      });
      setComments((prev) => [res.data, ...prev]);
      setNoidung("");
      setSao(5);
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."
          : "Gửi bình luận thất bại, thử lại nhé."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (idbinhluan) => {
    if (!window.confirm("Xóa bình luận này?")) return;
    try {
      await axiosInstance.delete(`/comment/${idbinhluan}`);
      setComments((prev) =>
        prev.filter((c) => c.idbinhluan !== idbinhluan)
      );
    } catch (err) {
      alert("Không xóa được bình luận");
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-[15px] mt-10">
      <div className="bg-white rounded-xl border border-highlands-tan p-5 md:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-2xl font-extrabold text-highlands-brown">
            Đánh giá &amp; Bình luận
          </h3>
          {comments.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-highlands-red">
                {avg}
              </span>
              <Stars value={Math.round(avg)} />
              <span className="text-sm text-gray-500">
                ({comments.length} đánh giá)
              </span>
            </div>
          )}
        </div>

        {/* Form gửi bình luận */}
        <div className="mt-5">
          {token ? (
            <form
              onSubmit={handleSubmit}
              className="bg-highlands-cream rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-semibold">Đánh giá của bạn:</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSao(n)}
                      className={`text-2xl leading-none transition ${
                        n <= sao ? "text-highlands-gold2" : "text-gray-300"
                      }`}
                      aria-label={`${n} sao`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={noidung}
                onChange={(e) => setNoidung(e.target.value)}
                rows={3}
                placeholder="Chia sẻ cảm nhận của bạn về món này..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-highlands-red/40"
              />
              {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="mt-3 bg-highlands-red text-white px-5 py-2 rounded-md hover:bg-highlands-red2 disabled:opacity-50"
              >
                {submitting ? "Đang gửi..." : "Gửi bình luận"}
              </button>
            </form>
          ) : (
            <div className="bg-highlands-cream rounded-lg p-4 text-sm">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-highlands-red font-semibold underline"
              >
                Đăng nhập
              </button>{" "}
              để viết đánh giá cho sản phẩm này.
            </div>
          )}
        </div>

        {/* Danh sách bình luận */}
        <div className="mt-6 space-y-4">
          {loading ? (
            <p className="text-gray-500">Đang tải bình luận...</p>
          ) : comments.length === 0 ? (
            <p className="text-gray-500">
              Chưa có bình luận nào. Hãy là người đầu tiên đánh giá!
            </p>
          ) : (
            comments.map((c) => (
              <div
                key={c.idbinhluan}
                className="border-b border-gray-100 pb-4 last:border-0"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-highlands-red text-white grid place-items-center font-bold uppercase">
                      {(c.tennguoidung || "?").charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">
                        {c.tennguoidung}
                      </p>
                      <div className="flex items-center gap-2">
                        <Stars value={c.sao} size="text-xs" />
                        <span className="text-xs text-gray-400">
                          {formatDate(c.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {myId === c.idnguoidung && (
                    <button
                      type="button"
                      onClick={() => handleDelete(c.idbinhluan)}
                      className="text-gray-400 hover:text-highlands-red text-sm"
                      aria-label="Xóa bình luận"
                    >
                      Xóa
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm text-highlands-ink/90 pl-12">
                  {c.noidung}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
