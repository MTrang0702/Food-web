import React, { createContext, useContext, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosConfig";

/**
 * ==========================================================================
 * FavoritesContext.js — ⭐ YÊU THÍCH VỚI CƠ CHẾ "LAI" (HYBRID)
 * --------------------------------------------------------------------------
 * ĐÂY LÀ CONTEXT TINH VI NHẤT DỰ ÁN, đáng nêu riêng khi báo cáo vì nó xử lý
 * được cả 2 trạng thái người dùng:
 *
 *   CHƯA ĐĂNG NHẬP → lưu localStorage  (khách vãng lai vẫn thả tim được)
 *   ĐÃ ĐĂNG NHẬP  → đồng bộ với bảng Favorites trên server
 *                    (đổi máy/đổi trình duyệt vẫn còn danh sách)
 *
 * SO SÁNH VỚI CartContext: giỏ hàng CHỈ lưu local, còn yêu thích thì có
 * đồng bộ server. Đây là chủ ý — giỏ hàng là dữ liệu tạm, yêu thích là dữ liệu lâu dài.
 *
 * ⭐ KỸ THUẬT "OPTIMISTIC UPDATE" (cập nhật lạc quan) — xem hàm toggleFavorite:
 *    Đổi giao diện NGAY LẬP TỨC rồi mới gọi API ngầm phía sau, thay vì bắt
 *    người dùng chờ mạng phản hồi. Trái tim đổi màu tức thì → cảm giác mượt.
 *
 * ⚠️ HAI HẠN CHẾ:
 *   (a) Nếu API thất bại, giao diện KHÔNG được hoàn tác (chỉ console.error).
 *       -> Người dùng tưởng đã lưu nhưng server chưa ghi. Cách sửa chuẩn:
 *          bắt lỗi trong .catch() rồi setItems() trả về trạng thái trước đó.
 *   (b) Khi đăng nhập, danh sách local KHÔNG được gộp lên server — nó bị GHI ĐÈ
 *       bởi dữ liệu server (dòng setItems(res.data)). Khách thả tim 5 món rồi
 *       đăng nhập là mất sạch 5 món đó.
 * ==========================================================================
 *
 * Favorites (Yêu thích):
 * - Đã đăng nhập  → đồng bộ với backend (bảng Favorites theo từng user)
 * - Chưa đăng nhập → lưu localStorage như cũ
 */
const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  // Khởi tạo LƯỜI (lazy initializer): hàm trong useState chỉ chạy 1 lần ở lần
  // render đầu, không chạy lại mỗi lần re-render -> tiết kiệm.
  // try/catch phòng trường hợp localStorage chứa JSON hỏng (người dùng sửa tay).
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites") || "[]");
    } catch {
      return [];
    }
  });
  // ⚠️ Đọc token 1 lần lúc render. Nếu người dùng đăng nhập ở tab khác, biến này
  //    KHÔNG tự cập nhật cho tới khi component render lại.
  const token = localStorage.getItem("token");

  // Khi đã đăng nhập: tải danh sách yêu thích từ server
  useEffect(() => {
    if (!token) return;
    axiosInstance
      .get("/favorites")
      .then((res) => setItems(res.data))
      .catch(() => {
        /* token hết hạn → giữ bản local */
      });
  }, [token]);

  // Chưa đăng nhập: vẫn lưu local để không mất khi reload
  useEffect(() => {
    if (!token) localStorage.setItem("favorites", JSON.stringify(items));
  }, [items, token]);

  // Kiểm tra 1 sản phẩm đã được thả tim chưa -> quyết định hiện ♥ hay ♡
  const isFavorite = (id) => items.some((x) => x.idsp === id);

  // ⭐ TOGGLE: đang thích thì bỏ, chưa thích thì thêm — cùng 1 nút bấm
  const toggleFavorite = (product) => {
    const exist = isFavorite(product.idsp);

    // BƯỚC 1 — OPTIMISTIC: đổi giao diện NGAY, không đợi server
    // Cập nhật UI ngay (optimistic), gọi API sau
    setItems((prev) => {
      if (exist) return prev.filter((x) => x.idsp !== product.idsp);
      return [
        ...prev,
        {
          idsp: product.idsp,
          tensp: product.tensp,
          hinhanh: product.hinhanh,
          giaban: product.giaban,
          type_name: product.type_name,
          soluong: product.soluong,
        },
      ];
    });

    // BƯỚC 2 — Đồng bộ ngầm với server (CHỈ khi đã đăng nhập).
    // Chưa đăng nhập thì bỏ qua, dữ liệu đã được useEffect ở trên lưu localStorage.
    if (token) {
      const req = exist
        ? axiosInstance.delete(`/favorites/${product.idsp}`) // đang thích -> bỏ
        : axiosInstance.post(`/favorites/${product.idsp}`); // chưa thích -> thêm
      // ⚠️ Chỉ ghi log, KHÔNG rollback giao diện khi lỗi — xem hạn chế (a) ở đầu file
      req.catch((err) => console.error("Lỗi đồng bộ yêu thích:", err));
    }
  };

  const removeFavorite = (id) => {
    setItems((prev) => prev.filter((x) => x.idsp !== id));
    if (token) {
      axiosInstance
        .delete(`/favorites/${id}`)
        .catch((err) => console.error("Lỗi đồng bộ yêu thích:", err));
    }
  };

  const clearFavorites = () => {
    const ids = items.map((x) => x.idsp);
    setItems([]);
    if (token) {
      ids.forEach((id) =>
        axiosInstance.delete(`/favorites/${id}`).catch(() => {})
      );
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        items,
        count: items.length,
        isFavorite,
        toggleFavorite,
        removeFavorite,
        clearFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  // ⭐ MẪU THIẾT KẾ "NULL OBJECT": nếu component vô tình được render BÊN NGOÀI
  //    FavoritesProvider thì ctx = null, và `const {count} = null` sẽ làm SẬP app.
  //    Thay vì crash, trả về một object rỗng có đủ các hàm (không làm gì).
  //    Giao diện hiện 0 sản phẩm nhưng ứng dụng vẫn chạy bình thường.
  //    (Cách khác cũng phổ biến: throw Error để lập trình viên phát hiện sớm sai sót.)
  // Safe fallback nếu component được render ngoài provider (tránh crash)
  if (!ctx) {
    return {
      items: [],
      count: 0,
      isFavorite: () => false,
      toggleFavorite: () => {},
      removeFavorite: () => {},
      clearFavorites: () => {},
    };
  }
  return ctx;
};

export default FavoritesContext;
