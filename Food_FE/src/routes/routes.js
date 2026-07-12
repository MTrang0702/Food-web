import { memo, Suspense } from "react";
import { useRoutes } from "react-router-dom";
import {
  PATH_ABOUT,
  PATH_CONTACT,
  PATH_DETAIL,
  PATH_FAVORITES,
  PATH_HOME,
  PATH_LOGIN,
  PATH_NEWS,
  PATH_NEWS_DETAIL,
  PATH_PRODUCTS_LIST,
  PATH_PROFILE,
  PATH_REGISTER,
  PATH_STORES,
} from "./path";
import LoginPage from "../Pages/LoginPage/LoginPage";
import LandingPage from "../Pages/HomePage/LandingPage";
import About from "../Pages/About/About";
import News from "../Pages/News/News";
import NewsDetail from "../Pages/News/NewsDetail";
import ListProducts from "../Pages/ListProducts/ListProducts";
import ProductDetail from "../Pages/Detail/ProductDetail";
import Profile from "../Pages/Profile/Profile";
import Cart from "../Pages/Cart/Cart";
import Orders from "../Pages/Cart/Orders";
import Stores from "../Pages/Stores/Stores";
import Contact from "../Pages/Contact/Contact";
import Favorites from "../Pages/Favorites/Favorites";
import AdminDashboard from "../Pages/Admin/AdminDashboard";
import AdminLogin from "../Components/AdminLogin";
import AdminLayout from "../Layouts/AdminLayout";
import AdminProducts from "../Pages/Admin/AdminProducts";
import AdminNews from "../Pages/Admin/AdminNews/AdminNews";
import TypeFood from "../Pages/Admin/AdminTypes/AdminTypes";
import OrdersManagerment from "../Pages/Admin/Donhang/OrdersManagerment";
import UserTable from "../Pages/Admin/Accounts/UserTable";
import ProtectedRoute from "./ProtectedRoute";
import RequireAuth from "./RequireAuth";
import PageLayout from "../Layouts/Layouts";

const Loading = () => <p className="suspense_loading">Đang tải...</p>;

function Router() {
  const routes = [
    // ── Public routes (có Navbar + Footer) ──────────────────────
    {
      element: (
        <Suspense fallback={<Loading />}>
          <PageLayout />
        </Suspense>
      ),
      children: [
        { path: PATH_HOME, element: <LandingPage /> },
        { path: PATH_LOGIN, element: <LoginPage /> },
        { path: PATH_REGISTER, element: <LoginPage /> },
        { path: PATH_PRODUCTS_LIST, element: <ListProducts /> },
        { path: PATH_ABOUT, element: <About /> },
        { path: PATH_NEWS, element: <News /> },
        { path: PATH_NEWS_DETAIL, element: <NewsDetail /> },
        { path: PATH_DETAIL, element: <ProductDetail /> },
        {
          path: PATH_PROFILE,
          element: (
            <RequireAuth>
              <Profile />
            </RequireAuth>
          ),
        },
        { path: PATH_STORES, element: <Stores /> },
        { path: PATH_CONTACT, element: <Contact /> },
        { path: PATH_FAVORITES, element: <Favorites /> },
        { path: "/cart", element: <Cart /> },
        { path: "/Orders", element: <Orders /> },
      ],
    },

    // ── Admin login (không cần layout) ───────────────────────────
    { path: "/adminLogin", element: <AdminLogin /> },

    // ── Admin routes (có SideBar, bảo vệ bằng ProtectedRoute) ───
    {
      element: (
        <Suspense fallback={<Loading />}>
          <ProtectedRoute element={<AdminLayout />} />
        </Suspense>
      ),
      children: [
        { path: "/admin", element: <AdminDashboard /> },
        { path: "/admin/products", element: <AdminProducts /> },
        { path: "/admin/news", element: <AdminNews /> },
        { path: "/admin/types", element: <TypeFood /> },
        { path: "/admin/orders", element: <OrdersManagerment /> },
        { path: "/admin/accounts", element: <UserTable /> },
      ],
    },
  ];

  return useRoutes(routes);
}

export default memo(Router);