# 🍔 FoodWeb – Backend Setup Guide

## Cấu trúc thư mục

```
Food_Be/
├── Server.js              # Entry point
├── .env                   # Cấu hình môi trường (KHÔNG commit lên Git)
├── database.sql           # Schema + seed data MySQL
├── package.json
└── api/
    ├── Database.js        # Kết nối MySQL (đọc từ .env)
    ├── router.js          # Định nghĩa tất cả routes
    └── Controller/
        ├── ProductController.js   # Logic dành cho Client
        └── AdminController.js     # Logic dành cho Admin
```

---

## ⚙️ Cài đặt & Chạy

### Bước 1 – Tạo Database MySQL

```bash
mysql -u root -p < database.sql
```

### Bước 2 – Cấu hình file `.env`

```env
PORT=3000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=mật_khẩu_mysql_của_bạn
DB_NAME=FoodStore
JWT_SECRET=khóa_ngẫu_nhiên_tạo_bằng_lệnh_bên_dưới
```

Chép `.env.example` thành `.env` rồi điền giá trị. Tạo khóa cho `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Bước 3 – Cài dependencies

```bash
npm install
```

### Bước 4 – Chạy Backend

```bash
npm start
```

Server chạy tại: `http://localhost:3000`

---

## 🔌 API Endpoints

### Auth
| Method | URL         | Mô tả                 |
|--------|-------------|---------------------- |
| POST   | /login      | Đăng nhập (Client)    |
| POST   | /register   | Đăng ký               |
| POST   | /loginAdmin | Đăng nhập (Admin)     |

### Sản phẩm
| Method | URL                | Mô tả              |
|--------|--------------------|--------------------|
| GET    | /getProduct        | Danh sách SP       |
| GET    | /getDetailProduct  | Chi tiết SP        |
| GET    | /getType           | Danh sách loại     |
| GET    | /getProductinadmin | Danh sách SP admin |
| POST   | /Product           | Thêm SP            |
| PUT    | /Product/:idsp     | Sửa SP             |
| DELETE | /Product/:idsp     | Xóa SP             |

### Đơn hàng
| Method | URL               | Mô tả               |
|--------|-------------------|---------------------|
| POST   | /order            | Đặt hàng            |
| GET    | /order/:name      | Đơn hàng theo user  |
| PUT    | /order/:iddonhang | Cập nhật trạng thái |
| GET    | /getOrderAdmin    | Tất cả đơn (admin)  |

### Tin tức
| Method | URL         | Mô tả        |
|--------|-------------|--------------|
| GET    | /Tintuc     | Xem tin tức  |
| POST   | /Tintuc     | Thêm tin tức |
| PUT    | /Tintuc/:id | Sửa          |
| DELETE | /Tintuc/:id | Xóa          |

---

## 🗄️ Sơ đồ Database

```
Type ──── SanPham ──── SanPhamChiTiet
User ──── DonHang ──── DonHangChiTiet
TinTuc (độc lập)
```

---

## ⚠️ Lỗi thường gặp

| Lỗi | Giải pháp |
|-----|-----------|
| `Error connecting to MySQL` | Kiểm tra DB_PASSWORD trong .env và chạy database.sql |
| `Cannot find module 'express'` | Chạy `npm install` |
| `EADDRINUSE :3000` | Đổi PORT trong .env |
| `ER_NO_SUCH_TABLE` | Chạy lại database.sql |
