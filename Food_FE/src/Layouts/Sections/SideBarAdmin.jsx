import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function SideBarAdmin() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [Name, setName] = useState(localStorage.getItem("Name") || null);
  return (
    <div className="bg-mintra-header text-white w-56 flex flex-col min-h-screen ">
      <div className="flex items-center justify-center h-20 border-b border-white/10">
        <h1 className="text-3xl font-bold">ADMIN</h1>
      </div>
      <nav className="flex-1">
        <ul className="divide-y-2 divide-white/5 border-b-2 border-white/5">
          <li>
            <Link
              to="/admin"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Trang chủ
            </Link>
          </li>
          <li>
            <Link
              to="/admin/orders"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Đơn hàng
            </Link>
          </li>
          <li>
            <Link
              to="/admin/products"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Sản phẩm
            </Link>
          </li>
          <li>
            <Link
              to="/admin/News"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Tin tức
            </Link>
          </li>
          <li>
            <Link
              to="/admin/types"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Loại đồ ăn
            </Link>
          </li>
          <li>
            <Link
              to="/admin/accounts"
              className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
            >
              Quản lý tài khoản
            </Link>
          </li>
          <li>
            <div>
              <button
                onClick={() => {
                  localStorage.clear();
                  setToken(null); // assuming setToken is a function passed as prop
                  navigate("/adminLogin");
                }}
                className="block py-3 px-4 origin-left hover:text-mintra-headerGold hover:scale-110 transition duration-200"
              >
                Đăng xuất
              </button>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  );
}
