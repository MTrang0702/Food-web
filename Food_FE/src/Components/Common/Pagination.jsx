import React from "react";

// Dãy nút chuyển trang. `totalPages` do server trả về; chỉ có 1 trang thì ẩn.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  // Nhiều trang thì chỉ hiện trang đầu, trang cuối và các trang quanh trang hiện tại
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 2
  );

  return (
    <nav aria-label="Phân trang" className="flex flex-wrap justify-center items-center mt-4">
      {pages.map((n, i) => (
        <React.Fragment key={n}>
          {i > 0 && n - pages[i - 1] > 1 && <span className="px-1">…</span>}
          <button
            type="button"
            onClick={() => onChange(n)}
            aria-current={n === page ? "page" : undefined}
            className={`m-1 px-4 py-2 rounded-md font-bold border border-orange-600 shadow-md transition duration-200 ease-in focus:outline-none ${
              n === page
                ? "bg-orange-600 text-white"
                : "bg-white text-orange-600 hover:bg-orange-600 hover:text-white"
            }`}
          >
            {n}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
}
