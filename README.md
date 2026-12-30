- ẩn phần voucher giao diện: hiện tại e thấy đoạn người dùng đặt hàng có cái khung nhập mã voucher
- check lại validate giúp em bên người dùng hình như có hiển thị dưới các ô, còn admin thì chưa (cần hiển thị dưới các ô)
- có 1 quy tắc về đặt hàng để tránh spam đặt hàng 


## Đã cập nhật

- **Voucher:** đã ẩn khung nhập mã ở trang giỏ hàng. Muốn hiện lại thì đổi `SHOW_VOUCHER = true` trong `Food_FE/src/Pages/Cart/Cart.jsx`.
- **Validate:** lỗi hiện ngay dưới từng ô ở cả trang người dùng và trang admin. Quy tắc dùng chung nằm ở `Food_FE/src/utils/validate.js`.
- **Chống spam đặt hàng** (kiểm tra ở backend, `ProductController.postOrder`):
  - Hai lần đặt hàng của một tài khoản phải cách nhau ít nhất 60 giây (`ORDER_COOLDOWN_SECONDS`).
  - Mỗi tài khoản có tối đa 3 đơn "Chờ xác nhận" cùng lúc (`MAX_PENDING_ORDERS`).
- **Trừ kho:** `DonHangChiTiet` có thêm cột `idsp`, kho được trừ theo mã món khi đơn chuyển "Đang giao". Database cũ tự thêm cột khi khởi động backend, không cần chạy SQL.
- **Giá đơn hàng:** server tự tính lại từ bảng `SanPham` và `Food_Be/api/menuOptions.js`. Đổi giá size/topping thì sửa cả file này và `ProductDetail.jsx`.
- **Đăng ký:** tài khoản tự đăng ký luôn là Customer.
- **Trạng thái đơn:** khách chỉ sửa được đơn của mình, và chỉ được đi đúng bước kế tiếp.

Tài liệu ôn phản biện: mở `CAM_NANG_PHAN_BIEN.html` bằng trình duyệt.
