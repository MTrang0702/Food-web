/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Giữ nguyên tên key "highlands" để không phải sửa class trong components,
        // nhưng giá trị đã đổi sang bảng màu đồ ngọt (hồng dâu / kem / chocolate / caramel).
        highlands: {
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
          // Màu gốc Highlands — chỉ dùng cho thanh header trên cùng
          header:     "#8B1E1E", // đỏ Highlands gốc
          headerGold: "#CC9554", // vàng gold gốc (accent active)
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
