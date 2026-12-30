- ẩn phần voucher giao diện: hiện tại e thấy đoạn người dùng đặt hàng có cái khung nhập mã voucher
- check lại validate giúp em bên người dùng hình như có hiển thị dưới các ô, còn admin thì chưa (cần hiển thị dưới các ô)
- có 1 quy tắc về đặt hàng để tránh spam đặt hàng 


## Đã cập nhật

- **Voucher:** đã ẩn khung nhập mã ở trang giỏ hàng. Muốn hiện lại thì đổi `SHOW_VOUCHER = true` trong `Food_FE/src/Pages/Cart/Cart.jsx`.
- **Validate:** lỗi hiện ngay dưới từng ô ở cả trang người dùng và trang admin. Quy tắc dùng chung nằm ở `Food_FE/src/utils/validate.js`.
- **Chống spam đặt hàng** (kiểm tra ở backend, `ProductController.postOrder`):
  - Hai lần đặt hàng của một tài khoản phải cách nhau ít nhất 60 giây (`ORDER_COOLDOWN_SECONDS`).
  - Mỗi tài khoản có tối đa 3 đơn "Chờ xác nhận" cùng lúc (`MAX_PENDING_ORDERS`).
- **Kho:** trừ ngay khi khách đặt, trả lại khi khách hủy. Hai khách tranh ly cuối thì chỉ một người đặt được.
- **Giá đơn hàng:** server tự tính từ bảng `SanPham`, `Size`, `Topping`. Admin sửa giá size/topping ở trang **Size & Topping**.
- **Hồ sơ:** xem, sửa hồ sơ và đổi mật khẩu theo id trong token, không theo tên.
- **Phân trang ở server:** thực đơn, sản phẩm và đơn hàng của admin.
- **Database cũ:** backend tự thêm cột/bảng mới khi khởi động (`Food_Be/api/schema.js`), không cần chạy SQL.
- **File `.env`:** không còn trong Git. Chép `Food_Be/.env.example` thành `Food_Be/.env` rồi điền mật khẩu MySQL và `JWT_SECRET`.
- **Đăng ký:** tài khoản tự đăng ký luôn là Customer.
- **Trạng thái đơn:** khách chỉ sửa được đơn của mình, và chỉ được đi đúng bước kế tiếp.

Tài liệu ôn phản biện: mở `CAM_NANG_PHAN_BIEN.html` bằng trình duyệt.
