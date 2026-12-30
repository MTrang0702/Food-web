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
import AdminMenuOptions from "../Pages/Admin/AdminMenuOptions/AdminMenuOptions";
import OrdersManagerment from "../Pages/Admin/Donhang/OrdersManagerment";
import UserTable from "../Pages/Admin/Accounts/UserTable";
import ProtectedRoute from "./ProtectedRoute";
import RequireAuth from "./RequireAuth";
import PageLayout from "../Layouts/Layouts";

// ============================================================================
// routes.js — SƠ ĐỒ ĐIỀU HƯỚNG TOÀN ỨNG DỤNG (React Router v6)
// ----------------------------------------------------------------------------
// Dùng useRoutes(): khai báo route bằng MẢNG OBJECT thay vì JSX <Route>.
// Ưu điểm: dễ đọc, dễ lồng nhau, dễ áp layout chung cho từng nhóm.
//
// CẤU TRÚC 3 NHÓM:
//
//   ① NHÓM CÔNG KHAI — bọc trong <PageLayout /> (Navbar + Footer + <Outlet/>)
//        /  /Login  /register  /list-products  /about  /news  /news/:id
//        /list-products/detail/:idsp  /stores  /contact  /favorites  /cart  /Orders
//        Trong đó CHỈ /profile được bọc thêm <RequireAuth>
//
//   ② /adminLogin — đứng RIÊNG, không layout (trang đăng nhập toàn màn hình)
//
//   ③ NHÓM QUẢN TRỊ — bọc <ProtectedRoute element={<AdminLayout/>}>
//        /admin  /admin/products  /admin/news  /admin/types
//        /admin/orders  /admin/accounts
//
// ⚠️ BA ĐIỂM CẦN LƯU Ý KHI BÁO CÁO:
//   (a) /cart và /Orders KHÔNG được bọc RequireAuth. Chủ ý với /cart (khách
//       xem giỏ trước, đăng nhập sau khi bấm đặt hàng), nhưng /Orders thì
//       vào khi chưa đăng nhập sẽ gọi API và nhận 401 -> hiện danh sách rỗng.
//   (b) KHÔNG có route "*" (404) -> gõ URL sai sẽ ra trang TRẮNG.
//       Nên bổ sung: { path: "*", element: <NotFound /> }
//   (c) Có <Suspense> nhưng KHÔNG dùng React.lazy() -> tất cả component đều
//       import tĩnh, tải một lần từ đầu. Suspense ở đây thực chất không phát huy
//       tác dụng. Muốn tối ưu thật thì đổi sang: const Cart = lazy(() => import(...))
// ============================================================================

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
        // Trang DUY NHẤT trong nhóm công khai được bảo vệ bằng RequireAuth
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
        // ⚠️ 2 route này KHÔNG bọc RequireAuth — xem ghi chú (a) ở đầu file.
        //    /cart: cố ý (khách xem giỏ trước, Cart.jsx tự đẩy sang /Login khi đặt hàng)
        //    /Orders: nên bổ sung RequireAuth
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
        { path: "/admin/menu-options", element: <AdminMenuOptions /> },
        { path: "/admin/orders", element: <OrdersManagerment /> },
        { path: "/admin/accounts", element: <UserTable /> },
      ],
    },
  ];

  return useRoutes(routes);
}

export default memo(Router);