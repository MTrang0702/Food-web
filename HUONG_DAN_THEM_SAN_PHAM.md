# 🍰 Hướng dẫn quản lý sản phẩm — Sweet House

Tài liệu này hướng dẫn cách **thêm / sửa / xóa sản phẩm**, cách **xử lý hình ảnh**, và những lưu ý quan trọng để tránh lỗi.

---

## 1. Đăng nhập trang Admin

1. Mở trình duyệt vào: **http://localhost:5173/adminLogin**
2. Đăng nhập bằng tài khoản quản trị:
   - **Email:** `adminadmin@gmail.com`
   - **Mật khẩu:** `admin123`
3. Sau khi đăng nhập, bạn vào được **Admin Panel** với menu bên trái:
   - 📊 Trang chủ (thống kê)
   - 📦 Đơn hàng
   - 🍰 Sản phẩm
   - 📰 Tin tức
   - 🏷️ Loại đồ ăn (danh mục)
   - 👥 Quản lý tài khoản

> ⚠️ Tài khoản khách hàng (Customer) **không** đăng nhập được vào admin — hệ thống sẽ báo "Tài khoản không có quyền đăng nhập".

---

## 2. Thêm sản phẩm mới

Vào menu **Sản phẩm** → bấm nút **"Thêm mới"**. Một cửa sổ hiện ra với các trường:

| Trường | Bắt buộc | Ví dụ | Ghi chú |
|--------|:--------:|-------|---------|
| **Tên sản phẩm** | ✅ | `Bánh Tiramisu Phô Mai` | Tên hiển thị cho khách |
| **Số lượng** | ✅ | `50` | Số lượng tồn kho. Khách không mua quá số này |
| **Loại** (danh mục) | ✅ | `Bánh ngọt` | Chọn từ danh sách. Quản lý ở menu "Loại đồ ăn" |
| **Giá bán** | ✅ | `45000` | Đơn vị **VND**, chỉ nhập số, **không** dấu chấm/phẩy |
| **Mô tả sản phẩm** | nên có | `Bánh mềm ẩm, vị cà phê...` | Hiển thị ở trang chi tiết |
| **Thương hiệu** | nên có | `Sweet House` | Hiển thị nhỏ ở trang chi tiết |
| **Hình ảnh** | nên có | chọn file `.jpg/.png` | Xem mục 4 bên dưới |

Bấm **"Thêm sản phẩm"** → nếu thành công sẽ hiện thông báo *"Thêm sản phẩm thành công"*. Nếu lỗi sẽ hiện thông báo lỗi cụ thể (không còn báo "thành công" giả như trước).

---

## 3. Sửa / Xóa sản phẩm

- **Sửa:** ở bảng sản phẩm, bấm nút **Sửa** trên dòng tương ứng → chỉnh các trường → bấm **Lưu**.
  - Nếu **không chọn ảnh mới**, sản phẩm **giữ nguyên ảnh cũ**.
  - Nếu chọn ảnh mới, ảnh sẽ được thay.
- **Xóa:** bấm nút **Xóa** → sản phẩm bị xóa khỏi cửa hàng (kèm phần mô tả chi tiết).

---

## 4. Hình ảnh sản phẩm — Quan trọng ⭐

Hệ thống hỗ trợ **2 loại ảnh**, và tự động phân biệt:

### a) Ảnh tải lên từ máy (qua form Admin)
- Khi bạn chọn file ảnh trong form, ảnh được **upload lên server** và lưu vào thư mục:
  ```
  Food_Be/assets/
  ```
- Tên file được đổi tự động theo thời gian (vd: `1718000000000.jpg`) để tránh trùng.
- Trong CSDL, cột `hinhanh` lưu **tên file** (vd: `1718000000000.jpg`).
- Khi hiển thị, web tự ghép thành: `http://localhost:3000/assets/1718000000000.jpg`

### b) Ảnh từ link internet (CDN)
- Dữ liệu mẫu hiện tại dùng ảnh từ website Highlands (vd: `https://www.highlandscoffee.com.vn/.../abc.jpg`).
- Nếu cột `hinhanh` bắt đầu bằng `http://` hoặc `https://`, web sẽ **dùng thẳng link đó**, không ghép `/assets/`.

> 🔧 Logic này nằm ở file `Food_FE/src/Components/Common/imageUrl.js` (hàm `productImageUrl`).
> Nhờ vậy bạn có thể trộn lẫn ảnh upload và ảnh CDN mà không bị lỗi.

### Khuyến nghị về ảnh
- **Định dạng:** `.jpg`, `.png`, `.webp`
- **Kích thước:** nên vuông hoặc tỉ lệ 4:3, khoảng **400×400px – 800×800px**
- **Dung lượng:** dưới ~500KB để tải nhanh
- **Nền:** nền trắng/sáng cho đẹp đồng bộ với layout

---

## 5. Quản lý danh mục (Loại đồ ăn)

Trước khi thêm sản phẩm thuộc loại mới, hãy tạo danh mục ở menu **Loại đồ ăn**:
- **Thêm:** nhập tên loại (vd: `Kem & Yaourt`) → Lưu
- **Sửa / Xóa:** tương tự

Các danh mục hiện có: `Trà & Trà sữa`, `Bánh ngọt`, `Đá xay & Cà phê ngọt`, `Tráng miệng`, `Combo ngọt`.

> ⚠️ Nếu xóa một danh mục đang có sản phẩm, các sản phẩm đó sẽ mất liên kết loại (cột `idType` thành NULL). Nên chuyển sản phẩm sang loại khác trước khi xóa.

---

## 6. Xử lý lỗi thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|------------|--------------------------|
| Thêm/sửa báo "thất bại" | Kiểm tra đã đăng nhập admin chưa; token có thể hết hạn (1 giờ) → đăng nhập lại |
| Ảnh không hiển thị | Kiểm tra backend đang chạy (port 3000); file ảnh có trong `Food_Be/assets/` không |
| Giá hiển thị sai | Giá phải nhập **số nguyên**, không dấu phân cách (đúng: `45000`, sai: `45.000`) |
| "Bạn cần đăng nhập" (401) | Phiên hết hạn — đăng nhập lại ở `/adminLogin` |
| "Không có quyền" (403) | Đang dùng tài khoản khách, cần tài khoản Admin |

---

## 7. Ghi chú kỹ thuật (cho lập trình viên)

- **Backend** lưu sản phẩm vào 2 bảng:
  - `SanPham` — thông tin chính (tên, ảnh, số lượng, loại, giá)
  - `SanPhamChiTiet` — mô tả & thương hiệu (liên kết qua `idsp`)
- **API liên quan** (đều yêu cầu quyền Admin, gửi kèm header `Authorization: Bearer <token>`):
  - `POST /Product` — thêm (multipart/form-data, field ảnh tên `hinhanh`)
  - `PUT /Product/:idsp` — sửa
  - `DELETE /Product/:idsp` — xóa
  - `GET /getProductinadmin` — danh sách cho trang admin
  - `GET /getProduct` — danh sách công khai (cho khách)
- Token đăng nhập có hiệu lực **1 giờ** (`JWT_EXPIRES_IN` trong `Food_Be/.env`).

---

*Tài liệu cập nhật cho dự án Sweet House (chuyển đổi từ FoodWeb, giữ layout Highlands).*
