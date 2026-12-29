import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosConfig";

// ============================================================================
// ProductComments.jsx — BÌNH LUẬN & ĐÁNH GIÁ SAO
// ----------------------------------------------------------------------------
// BA KHỐI: điểm trung bình · form gửi (nếu đã đăng nhập) · danh sách bình luận
//
// ⭐ PHÂN QUYỀN HIỂN THỊ Ở HAI TẦNG:
//     FE (file này) : chỉ hiện nút [Xóa] khi myId === c.idnguoidung
//     BE (UserFeaturesController.deleteComment) : kiểm tra thật bằng SQL
//   FE quyết định NHÌN THẤY GÌ, BE quyết định LÀM ĐƯỢC GÌ. Xóa nút bằng
//   DevTools rồi gọi API vẫn bị server trả 403.
// ============================================================================

// ⭐ VẼ DÃY SAO BẰNG KỸ THUẬT CẮT CHUỖI — gọn hơn hẳn việc map 5 phần tử:
//   Chuỗi "★★★★★" (5 sao) được cắt làm 2 phần theo `value`:
//     .slice(0, value)  -> phần sao ĐẶC (màu vàng)     vd value=3: "★★★"
//     .slice(value)     -> phần sao RỖNG (màu xám)     vd value=3: "★★"
//   Ghép lại trông như 3 sao vàng + 2 sao xám.
const Stars = ({ value = 0, size = "text-base" }) => (
  <span className={`${size} text-mintra-gold2 leading-none`}>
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

  const token = localStorage.getItem("token"); // có token -> hiện form gửi bình luận
  // ⭐ ÉP KIỂU QUAN TRỌNG: localStorage LUÔN trả CHUỖI, còn API trả SỐ.
  //   Nếu quên Number() thì phép so sánh `"5" === 5` là FALSE
  //   -> nút [Xóa] KHÔNG BAO GIỜ hiện ra dù đúng là bình luận của mình.
  //   Đây là lỗi kinh điển khi làm việc với localStorage.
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

  // ⭐ ĐIỂM TRUNG BÌNH, LÀM TRÒN 1 CHỮ SỐ THẬP PHÂN.
  //   Mẹo × 10 rồi ÷ 10:  4.6666 → ×10 = 46.666 → round = 47 → ÷10 = 4.7
  //   (Cách khác: .toFixed(1) nhưng trả về CHUỖI, còn cách này giữ kiểu SỐ.)
  //   Kiểm tra length > 0 để tránh chia cho 0 -> NaN khi chưa có bình luận nào.
  //   Lưu ý: điểm trung bình tính Ở FRONTEND, backend không tính sẵn.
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
      // ⭐ Backend trả về NGUYÊN object bình luận vừa tạo, nên chỉ cần chèn vào
      //   ĐẦU mảng (...prev đứng sau) là xong — KHÔNG phải gọi lại GET /comments.
      //   Tiết kiệm 1 vòng gọi mạng, giao diện cập nhật tức thì.
      setComments((prev) => [res.data, ...prev]);
      setNoidung(""); // dọn ô nhập
      setSao(5); // trả số sao về mặc định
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
      <div className="bg-white rounded-xl border border-mintra-tan p-5 md:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-2xl font-extrabold text-mintra-brown">
            Đánh giá &amp; Bình luận
          </h3>
          {comments.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-mintra-red">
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
              className="bg-mintra-cream rounded-lg p-4"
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
                        n <= sao ? "text-mintra-gold2" : "text-gray-300"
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
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-mintra-red/40"
              />
              {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="mt-3 bg-mintra-red text-white px-5 py-2 rounded-md hover:bg-mintra-red2 disabled:opacity-50"
              >
                {submitting ? "Đang gửi..." : "Gửi bình luận"}
              </button>
            </form>
          ) : (
            <div className="bg-mintra-cream rounded-lg p-4 text-sm">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-mintra-red font-semibold underline"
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
                    <div className="h-9 w-9 rounded-full bg-mintra-red text-white grid place-items-center font-bold uppercase">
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
                      className="text-gray-400 hover:text-mintra-red text-sm"
                      aria-label="Xóa bình luận"
                    >
                      Xóa
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm text-mintra-ink/90 pl-12">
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
