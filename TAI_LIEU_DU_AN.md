Muon chay thi dau tien phai khoi dong mysql = cach 
an nut window -> powershell -> Chay voi quyen admin 
paste lenh: net start MySQL96

# 🍰 Sweet House — Tài liệu dự án

Website bán đồ ngọt (trà sữa, bánh ngọt, đá xay, tráng miệng) xây dựng trên nền **React + Express + MySQL**, giao diện theo phong cách Highlands Coffee.

---

## 1. Tổng quan

| Mục | Thông tin |
|-----|-----------|
| **Tên dự án** | Sweet House (chuyển đổi từ FoodWeb) |
| **Loại** | Website thương mại điện tử bán đồ ngọt |
| **Frontend** | React 18 + React Router 6 + Tailwind CSS + MUI |
| **Backend** | Node.js + Express 4 |
| **Cơ sở dữ liệu** | MySQL 8/9 (database `foodstore`) |
| **Xác thực** | JWT (JSON Web Token), mật khẩu mã hóa bcrypt |
| **Giao diện** | Header đỏ Highlands gốc, thân hồng dâu/kem/chocolate |

---

## 2. Cấu trúc thư mục

```
FW2/
├── Food_Be/                     # BACKEND (Express + MySQL)
│   ├── Server.js                # Điểm khởi động server (port 3000)
│   ├── .env                     # Cấu hình DB, JWT, port (tự tạo từ .env.example, không đưa lên Git)
│   ├── database.sql             # Schema gốc
│   ├── migration_sweet.sql      # Script chuyển data sang đồ ngọt
│   ├── database_full_export.sql # Bản backup đầy đủ (cấu trúc + data)
│   ├── assets/                  # Ảnh sản phẩm upload qua admin
│   └── api/
│       ├── router.js            # Định nghĩa toàn bộ route + phân quyền
│       ├── Database.js          # Kết nối MySQL (callback API)
│       ├── middleware/
│       │   └── auth.js          # requireAuth / requireAdmin (JWT)
│       └── Controller/
│           ├── ProductController.js       # Sản phẩm, đăng nhập/ký, đơn hàng, hồ sơ
│           ├── AdminController.js          # CRUD admin (SP, user, loại, tin tức)
│           └── UserFeaturesController.js   # Yêu thích, voucher, bình luận
│
└── Food_FE/                     # FRONTEND (React)
    ├── tailwind.config.js       # Bảng màu (highlands.*)
    ├── .env                     # REACT_APP_API_URL
    └── src/
        ├── api/axiosConfig.js   # Axios + tự gắn token vào header
        ├── Context/
        │   ├── CartContext.js   # Giỏ hàng (size/topping/ghi chú)
        │   └── AuthContext.js   # Trạng thái đăng nhập
        ├── Components/
        │   ├── Common/imageUrl.js      # Xử lý URL ảnh (CDN vs upload)
        │   ├── Favorites/FavoritesContext.js  # Yêu thích (đồng bộ backend)
        │   ├── Product/ProductComments.jsx    # Bình luận/đánh giá
        │   ├── Product/AddProduct.jsx         # Form thêm SP (admin)
        │   └── Product/UpdateProduct.jsx      # Form sửa SP (admin)
        ├── Layouts/Sections/Navbar.jsx  # Header (có badge giỏ hàng)
        ├── Pages/                       # Các trang
        └── routes/routes.js             # Khai báo route + ProtectedRoute
```

---

## 3. Cách chạy dự án

### Yêu cầu
- Node.js, MySQL đang chạy (service), đã import database `foodstore`

### Bước 1 — Backend

Lần đầu: chép `Food_Be/.env.example` thành `Food_Be/.env`, điền `DB_PASSWORD` và `JWT_SECRET`.

```bash
cd Food_Be
npm install
npm start          # chạy tại http://localhost:3000
```

### Bước 2 — Frontend
```bash
cd Food_FE
npm install
npm start          # chạy tại http://localhost:5173
```

### Import database (nếu chưa có)
```bash
mysql -u root -p < Food_Be/database_full_export.sql
```

---

## 4. Tài khoản mẫu

| Vai trò   | Email                  | Mật khẩu    | Đăng nhập tại |
|-----------|------------------------|-------------|---------------|
| Admin     | F  | admin123    | /adminLogin   |
| Khách 01  | customer1@gmail.com    | customer1   | /Login        |
| Khách 02  | customer2@gmail.com    | customer2   | /Login        |
| Khách 03  | customer3@gmail.com    | customer3   | /Login        |
| Khách 04  | customer4@gmail.com    | customer4   | /Login        |
| Khách 05  | customer5@gmail.com    | customer5   | /Login        |
---

## 5. Cơ sở dữ liệu — 12 bảng

| Bảng | Vai trò |
|------|---------|
| `type` | Danh mục sản phẩm (Trà & Trà sữa, Bánh ngọt...) |
| `sanpham` | Sản phẩm (tên, ảnh, số lượng, loại, giá) |
| `sanphamchitiet` | Mô tả & thương hiệu của sản phẩm |
| `user` | Người dùng (Admin / Customer), mật khẩu bcrypt |
| `tintuc` | Tin tức / bài viết |
| `donhang` | Đơn hàng (người nhận, tổng tiền, trạng thái) |
| `donhangchitiet` | Chi tiết từng món trong đơn |
| `favorites` | Sản phẩm yêu thích theo từng user |
| `voucher` | Mã giảm giá (SWEET10, NGOT20, TRACHIEU) |
| `binhluan` | Bình luận & đánh giá sao sản phẩm |
| `size` | Các size và phụ phí |
| `topping` | Các topping và phụ phí |

---

## 6. Chức năng chi tiết

### 6.1. Phía KHÁCH HÀNG (User)

| Chức năng | Mô tả |
|-----------|-------|
| **Trang chủ** | Banner, danh mục, sản phẩm nổi bật, tin tức, app thành viên |
| **Thực đơn** | Danh sách sản phẩm theo nhóm; **tìm kiếm** theo tên; **lọc** theo danh mục & khoảng giá |
| **Chi tiết sản phẩm** | Chọn **size** (S/M/L), **topping** (trân châu, kem cheese...), **ghi chú**; giá tự cập nhật theo lựa chọn |
| **Giỏ hàng** | Thêm/sửa số lượng/xóa; xem tạm tính → thành tiền (khung **mã giảm giá** đang ẩn) |
| **Đặt hàng** | Nhập thông tin nhận hàng; tạo đơn (cần đăng nhập); kho bị trừ ngay, hủy đơn thì trả lại |
| **Lịch sử đơn** | Xem các đơn đã đặt và trạng thái |
| **Yêu thích** | Đánh dấu ♥ sản phẩm; đồng bộ với tài khoản (lưu DB khi đã đăng nhập) |
| **Bình luận / Đánh giá** | Chấm sao (1–5) + viết nhận xét ở trang chi tiết; xóa bình luận của mình |
| **Tài khoản** | Đăng ký, đăng nhập, xem & sửa hồ sơ, đổi mật khẩu |
| **Tin tức** | Danh sách & chi tiết bài viết |
| **Cửa hàng / Liên hệ / Giới thiệu** | Trang thông tin tĩnh |

### 6.2. Phía QUẢN TRỊ (Admin)

| Chức năng | Mô tả |
|-----------|-------|
| **Dashboard** | Thống kê: tổng sản phẩm, khách hàng, đơn hàng, doanh thu; đơn theo trạng thái; đơn gần đây |
| **Quản lý sản phẩm** | Thêm / sửa / xóa sản phẩm (kèm upload ảnh) — *xem [HUONG_DAN_THEM_SAN_PHAM.md](HUONG_DAN_THEM_SAN_PHAM.md)* |
| **Quản lý danh mục** | Thêm / sửa / xóa loại sản phẩm |
| **Quản lý đơn hàng** | Xem tất cả đơn; đổi trạng thái (Chờ xác nhận → Đang xử lý → Đang giao; khách xác nhận Đã giao). Lọc theo trạng thái, tìm theo tên, phân trang |
| **Quản lý tài khoản** | Thêm / sửa / xóa người dùng |
| **Quản lý tin tức** | Thêm / sửa / xóa bài viết (kèm ảnh) |

---

## 7. Phân quyền & bảo mật

- **JWT**: đăng nhập trả về token (hiệu lực **7 ngày**; giao diện tự đăng xuất sau 1 giờ không thao tác), lưu ở `localStorage`. Axios tự gắn `Authorization: Bearer <token>` vào mọi request.
- **Middleware** (`api/middleware/auth.js`):
  - `requireAuth` — yêu cầu đã đăng nhập (đặt/đơn hàng, yêu thích, bình luận, hồ sơ)
  - `requireAdmin` — yêu cầu vai trò Admin (toàn bộ CRUD quản trị)
- Khách thường gọi API admin → **403**; không có token → **401**.
- **Chống SQL injection**: tất cả truy vấn dùng tham số hóa (`?` placeholders).
- **Mật khẩu** mã hóa bằng bcrypt, không lưu dạng thường.

---

## 8. Danh sách API chính

### Công khai
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/getProduct?page=&limit=&search=&type=&min=&max=` | Danh sách sản phẩm, có lọc và phân trang |
| GET | `/getType` | Danh sách danh mục |
| GET | `/menu-options` | Danh sách size, topping và phụ phí |
| GET | `/getDetailProduct?idsp=` | Đủ thông tin của 1 sản phẩm |
| GET | `/Tintuc` | Danh sách tin tức |
| GET | `/comments/:idsp` | Bình luận của 1 sản phẩm |
| POST | `/voucher/validate` | Kiểm tra mã giảm giá |
| POST | `/login` · `/register` · `/loginAdmin` | Đăng nhập / đăng ký |

### Cần đăng nhập (requireAuth)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/order` | Đặt hàng |
| GET | `/order/:name` | Lịch sử đơn của user |
| GET·POST·DELETE | `/favorites` · `/favorites/:idsp` | Yêu thích |
| POST | `/comments/:idsp` | Gửi bình luận |
| DELETE | `/comment/:id` | Xóa bình luận (của mình / admin) |
| GET·POST | `/getProfile` · `/updateProfile` · `/updatepassword` | Hồ sơ |

### Chỉ Admin (requireAdmin)
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/stats` | Thống kê dashboard |
| GET | `/getProductinadmin?page=&search=` | Danh sách SP cho admin, có phân trang |
| POST·PUT·DELETE | `/Product` · `/Product/:idsp` | CRUD sản phẩm |
| POST·PUT·DELETE | `/sizes` · `/toppings` (`/:id`) | CRUD size, topping |
| POST·PUT·DELETE | `/Type` · `/Type/:id` | CRUD danh mục |
| GET·POST·PUT·DELETE | `/users` · `/users/:id` | CRUD tài khoản |
| POST·PUT·DELETE | `/Tintuc` · `/Tintuc/:id` | CRUD tin tức |
| GET | `/getOrderAdmin` | Tất cả đơn hàng |
| PUT | `/order/:iddonhang` | Đổi trạng thái đơn |

---

## 9. Hình ảnh sản phẩm

Hệ thống phân biệt 2 loại ảnh tự động (logic ở `Components/Common/imageUrl.js`):
- **Ảnh upload**: lưu ở `Food_Be/assets/`, DB lưu tên file → hiển thị qua `http://localhost:3000/assets/<file>`
- **Ảnh CDN**: DB lưu link `https://...` → dùng thẳng link

> Dữ liệu mẫu hiện dùng ảnh từ CDN Highlands. Chi tiết cách thêm ảnh xem file **[HUONG_DAN_THEM_SAN_PHAM.md](HUONG_DAN_THEM_SAN_PHAM.md)**.

---

## 10. Tài liệu liên quan

- **[HUONG_DAN_THEM_SAN_PHAM.md](HUONG_DAN_THEM_SAN_PHAM.md)** — hướng dẫn chi tiết thêm/sửa sản phẩm & xử lý ảnh
- `Food_Be/database_full_export.sql` — bản backup đầy đủ cơ sở dữ liệu
- `Food_Be/migration_sweet.sql` — script chuyển đổi data sang đồ ngọt

---

*Sweet House — đồ án website bán đồ ngọt. Cập nhật 2026-06-13.*
