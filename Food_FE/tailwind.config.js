/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        highlands: {
          red:    "#8B1E1E",
          red2:   "#A32626",
          red3:   "#6E1515",
          cream:  "#F7F1E6",
          ink:    "#1B1B1B",
          brown:  "#53382C",
          brown2: "#3E2A1E",
          gold:   "#CC9554",
          gold2:  "#B8823F",
          tan:    "#E9D8B8",
        },
      },
      fontFamily: {
        sans:    ["Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Playfair Display", "Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        hl: "0 10px 25px rgba(83, 56, 44, 0.12)",
      },
    },
  },
  plugins: [],
};