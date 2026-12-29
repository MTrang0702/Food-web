import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../Context/CartContext";
import { useFavorites } from "../../Components/Favorites/FavoritesContext";

// Icon giỏ hàng kèm badge số lượng
function CartLink({ count, className = "" }) {
  return (
    <NavLink
      to="/cart"
      className={`relative inline-flex items-center justify-center h-9 w-9 rounded-full ring-1 ring-white/20 text-white hover:bg-white/10 transition ${className}`}
      aria-label={`Giỏ hàng, ${count} món`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-mintra-gold text-mintra-ink text-[10px] font-bold leading-none">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </NavLink>
  );
}
// Icon yêu thích kèm badge số lượng
function FavoriteLink({ count, className = "" }) {
  return (
    <NavLink
      to="/favorites"
      className={`relative inline-flex items-center justify-center h-9 w-9 rounded-full ring-1 ring-white/20 text-white hover:bg-white/10 transition ${className}`}
      aria-label={`Yêu thích, ${count} sản phẩm`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
     {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-mintra-gold text-mintra-ink text-[10px] font-bold leading-none">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </NavLink>
  );
}
// ============================================================================
// Navbar.jsx — THANH ĐIỀU HƯỚNG (menu + badge giỏ hàng/yêu thích + đăng xuất)
// ----------------------------------------------------------------------------
// ⭐ BA LOGIC ĐÁNG NÊU:
//
//   ① MENU BÊN PHẢI ĐỔI THEO TRẠNG THÁI ĐĂNG NHẬP:
//        đã đăng nhập  → [TÀI KHOẢN] [ĐĂNG XUẤT]
//        chưa đăng nhập→ [ĐĂNG NHẬP] [ĐĂNG KÝ]
//
//   ② BADGE SỐ LƯỢNG lấy trực tiếp từ Context (không cần props):
//        cartCount     ← useCart()      : Σ quantity của mọi dòng giỏ
//        favoriteCount ← useFavorites() : số sản phẩm yêu thích
//      Đây chính là LÝ DO TỒN TẠI của Context — Navbar nằm rất xa trang giỏ
//      hàng trong cây component, nhưng vẫn cập nhật số ngay khi khách thêm món.
//      Hiển thị "99+" khi vượt 99 để badge không bị vỡ khung.
//
//   ③ ĐỒNG BỘ TRẠNG THÁI ĐĂNG NHẬP KHI CHUYỂN TRANG:
//      useEffect phụ thuộc [location.pathname] -> mỗi lần đổi URL thì đọc lại
//      localStorage. Nhờ đó đăng nhập ở /Login xong về trang chủ là menu đổi ngay.
//      ⚠️ ĐÂY LÀ CÁCH KHẮC PHỤC TẠM cho vấn đề AuthContext không được dùng
//         (xem ghi chú trong Context/AuthContext.js). Nếu AuthContext hoạt động
//         đúng thì chỉ cần `const { user } = useAuth()` là React tự cập nhật,
//         không phải "canh" theo đường dẫn như thế này.
// ============================================================================

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false); // trạng thái menu mobile
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const { cart } = useCart();
  // useMemo: chỉ tính lại tổng khi `cart` đổi, không tính lại khi mở/đóng menu
  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );
   const { count: favoriteCount } = useFavorites();
  // ⭐ Logic ③: đổi URL -> kiểm tra lại token -> menu phải/trái tự cập nhật
  useEffect(() => {
    setLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location.pathname]);

  const navLeft = useMemo(
    () => [
      { label: "TRANG CHỦ", to: "/" },
      { label: "THỰC ĐƠN", to: "/list-products" },
      { label: "VỀ MINTRA", to: "/about" },
      { label: "CỬA HÀNG", to: "/stores" },
      { label: "TIN TỨC", to: "/news" },
    ],
    []
  );

  // ĐĂNG XUẤT: xóa 4 khóa xác thực nhưng GIỮ LẠI "cart" và "favorites"
  // -> khách đăng xuất rồi vẫn còn giỏ hàng, đăng nhập lại là mua tiếp được.
  // ⚠️ Đoạn này TRÙNG chức năng với clearAuth() trong utils/session.js
  //    (bản kia còn xóa thêm "lastActivity"). Nên gọi clearAuth() cho thống nhất.
  // ⚠️ Cũng không gọi logout() của AuthContext (xem ghi chú ở AuthContext.js).
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("Name");
    localStorage.removeItem("idnguoidung");
    setLoggedIn(false);
    navigate("/");
  };

  const navRight = useMemo(() => {
    if (loggedIn) {
      return [
        { label: "TÀI KHOẢN", to: "/profile" },
        { label: "ĐĂNG XUẤT", onClick: handleLogout },
      ];
    }

    return [
      { label: "ĐĂNG NHẬP", to: "/Login" },
      { label: "ĐĂNG KÝ", to: "/register" },
    ];
  }, [loggedIn]);

  const navAll = useMemo(() => [...navLeft, ...navRight], [navLeft, navRight]);

  const desktopLinkClass = ({ isActive }) =>
    [
      "px-3 py-2 text-xs font-semibold tracking-wider uppercase text-white/90 hover:text-white transition relative",
      isActive ? "!text-mintra-headerGold after:content-[''] after:absolute after:left-3 after:right-3 after:-bottom-1 after:h-[2px] after:bg-mintra-headerGold" : "",
    ].join(" ");

  const mobileLinkClass = ({ isActive }) =>
    [
      "block w-full rounded-xl px-4 py-3 text-sm font-semibold",
      isActive ? "bg-white/10 text-white" : "text-white/90 hover:bg-white/10 hover:text-white",
    ].join(" ");

  return (
    <header className="sticky top-0 z-50 select-none">
      {/* Top bar */}
      <div className="bg-mintra-header">
        <div className="hl-container relative h-[72px] flex items-center">
          {/* Mobile: flags + cart */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              className="h-9 w-9 rounded-full ring-1 ring-white/20 overflow-hidden"
              aria-label="Tiếng Việt"
            >
              <img
                src="https://flagcdn.com/w40/vn.png"
                alt="VN"
                className="h-full w-full object-cover"
              />
            </button>
            
            <FavoriteLink count={favoriteCount} />
            <CartLink count={cartCount} />
          </div>

          {/* Desktop: left nav including home link */}
          <nav className="hidden md:flex items-center">
            {navLeft.map((it) => (
              <NavLink key={it.to} to={it.to} className={desktopLinkClass}>
                {it.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop: right nav + flags */}
          <div className="hidden md:flex items-center ml-auto">
            {navRight.map((it, index) =>
              it.onClick ? (
                <button
                  key={index}
                  type="button"
                  onClick={it.onClick}
                  className={desktopLinkClass({ isActive: false })}
                >
                  {it.label}
                </button>
              ) : (
                <NavLink key={it.to} to={it.to} className={desktopLinkClass}>
                  {it.label}
                </NavLink>
              )
            )}
            <FavoriteLink count={favoriteCount} className="ml-2" />
            <CartLink count={cartCount} className="ml-2" />
            <div className="ml-3 flex items-center gap-2">
              <button
                type="button"
                className="h-9 w-9 rounded-full ring-1 ring-white/20 overflow-hidden"
                aria-label="Tiếng Việt"
              >
                <img
                  src="https://flagcdn.com/w40/vn.png"
                  alt="VN"
                  className="h-full w-full object-cover"
                />
              </button>
             
            </div>
          </div>

          {/* Mobile: hamburger */}
          <button
            type="button"
            className="ml-auto md:hidden inline-flex items-center justify-center h-14 w-14 rounded-xl hover:bg-white/10 transition"
            aria-label="Mở menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <div className="space-y-1.5">
              <div className="h-0.5 w-6 bg-white" />
              <div className="h-0.5 w-6 bg-white" />
              <div className="h-0.5 w-6 bg-white" />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-mintra-header border-t border-white/10">
          <div className="hl-container py-4">
            <div className="grid gap-2">
              {navAll.map((it) => (
                <NavLink
                  key={it.label}
                  to={it.to}
                  className={mobileLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {it.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

