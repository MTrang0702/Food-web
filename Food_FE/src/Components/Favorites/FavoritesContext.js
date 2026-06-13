import React, { createContext, useContext, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosConfig";

/**
 * Favorites (Yêu thích):
 * - Đã đăng nhập  → đồng bộ với backend (bảng Favorites theo từng user)
 * - Chưa đăng nhập → lưu localStorage như cũ
 */
const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites") || "[]");
    } catch {
      return [];
    }
  });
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

  const isFavorite = (id) => items.some((x) => x.idsp === id);

  const toggleFavorite = (product) => {
    const exist = isFavorite(product.idsp);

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

    if (token) {
      const req = exist
        ? axiosInstance.delete(`/favorites/${product.idsp}`)
        : axiosInstance.post(`/favorites/${product.idsp}`);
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
