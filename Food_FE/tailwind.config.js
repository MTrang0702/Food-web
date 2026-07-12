/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Bảng màu thương hiệu MINTRA (hồng dâu / kem / chocolate / caramel).
        mintra: {
          red:    "#C2185B", // hồng dâu đậm (màu chủ đạo)
          red2:   "#D81B60", // hồng dâu tươi (hover/CTA)
          red3:   "#9C1349", // hồng dâu trầm
          cream:  "#FFF5F0", // kem hồng nhạt (nền)
          ink:    "#2B1B22", // chữ chính
          brown:  "#5D4037", // chocolate
          brown2: "#4E342E", // chocolate đậm
          gold:   "#E8A87C", // caramel sáng
          gold2:  "#D68C5C", // caramel đậm
          tan:    "#FAD4E0", // hồng pastel
          // Màu nhấn — dùng cho thanh header trên cùng
          header:     "#8B1E1E", // đỏ đậm
          headerGold: "#CC9554", // vàng gold (accent active)
        },
      },
      fontFamily: {
        sans:    ["Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Playfair Display", "Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        hl: "0 10px 25px rgba(194, 24, 91, 0.12)",
      },
    },
  },
  plugins: [],
};
