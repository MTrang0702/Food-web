import React, { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../../Context/CartContext";

const LOGO_URL =
  "https://www.highlandscoffee.com.vn/vnt_upload/weblink/red_BG_logo800.png";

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
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-highlands-gold text-highlands-ink text-[10px] font-bold leading-none">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </NavLink>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cart } = useCart();
  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const navLeft = useMemo(
    () => [
      { label: "THỰC ĐƠN", to: "/list-products" },
      { label: "VỀ HIGHLANDS", to: "/about" },
      { label: "CỬA HÀNG", to: "/stores" },
      { label: "TIN TỨC", to: "/news" },
    ],
    []
  );

  const navRight = useMemo(
    () => [
      { label: "GIAO HÀNG", to: "/cart" },
    ],
    []
  );

  const navAll = useMemo(() => [...navLeft, ...navRight], [navLeft, navRight]);

  const desktopLinkClass = ({ isActive }) =>
    [
      "px-3 py-2 text-xs font-semibold tracking-wider uppercase text-white/90 hover:text-white transition relative",
      isActive ? "!text-highlands-headerGold after:content-[''] after:absolute after:left-3 after:right-3 after:-bottom-1 after:h-[2px] after:bg-highlands-headerGold" : "",
    ].join(" ");

  const mobileLinkClass = ({ isActive }) =>
    [
      "block w-full rounded-xl px-4 py-3 text-sm font-semibold",
      isActive ? "bg-white/10 text-white" : "text-white/90 hover:bg-white/10 hover:text-white",
    ].join(" ");

  return (
    <header className="relative z-50 select-none">
      {/* Top bar */}
      <div className="bg-highlands-header">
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
            <button
              type="button"
              className="h-9 w-9 rounded-full ring-1 ring-white/20 overflow-hidden"
              aria-label="English"
            >
              <img
                src="https://flagcdn.com/w40/gb.png"
                alt="EN"
                className="h-full w-full object-cover"
              />
            </button>
            <CartLink count={cartCount} />
          </div>

          {/* Desktop: left nav */}
          <nav className="hidden md:flex items-center">
            {navLeft.map((it) => (
              <NavLink key={it.to} to={it.to} className={desktopLinkClass}>
                {it.label}
              </NavLink>
            ))}
          </nav>

          {/* Center logo */}
          <Link
            to="/"
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
            aria-label="FoodWeb"
          >
            <img
              src={LOGO_URL}
              alt="Highlands Coffee"
              className="h-12 md:h-[52px] w-auto"
            />
          </Link>

          {/* Desktop: right nav + flags */}
          <div className="hidden md:flex items-center ml-auto">
            {navRight.map((it) => (
              <NavLink key={it.to} to={it.to} className={desktopLinkClass}>
                {it.label}
              </NavLink>
            ))}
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
              <button
                type="button"
                className="h-9 w-9 rounded-full ring-1 ring-white/20 overflow-hidden"
                aria-label="English"
              >
                <img
                  src="https://flagcdn.com/w40/gb.png"
                  alt="EN"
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
        <div className="md:hidden bg-highlands-header border-t border-white/10">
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

