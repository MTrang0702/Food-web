import React, { createContext, useContext, useEffect, useState } from "react";

/**
 * Favorites (Yêu thích) - lưu trong localStorage, không cần backend.
 * Bổ sung chức năng: người dùng đánh dấu món yêu thích ngay từ home/list.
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

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(items));
  }, [items]);

  const isFavorite = (id) => items.some((x) => x.idsp === id);

  const toggleFavorite = (product) => {
    setItems((prev) => {
      const exist = prev.some((x) => x.idsp === product.idsp);
      if (exist) return prev.filter((x) => x.idsp !== product.idsp);
      return [...prev, {
        idsp: product.idsp,
        tensp: product.tensp,
        hinhanh: product.hinhanh,
        giaban: product.giaban,
        type_name: product.type_name,
      }];
    });
  };

  const removeFavorite = (id) =>
    setItems((prev) => prev.filter((x) => x.idsp !== id));
  const clearFavorites = () => setItems([]);

  return (
    <FavoritesContext.Provider
      value={{ items, count: items.length, isFavorite, toggleFavorite, removeFavorite, clearFavorites }}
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
