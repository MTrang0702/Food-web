// ============================================================================
// router.js — BẢNG ĐỊNH TUYẾN & PHÂN QUYỀN TOÀN HỆ THỐNG
// ----------------------------------------------------------------------------
// File này trả lời 3 câu hỏi cho MỌI chức năng:
//   1. Đường dẫn nào?      -> app.route("/...")
//   2. Ai được gọi?        -> không có middleware = công khai
//                             requireAuth  = phải đăng nhập
//                             requireAdmin = phải là Admin
//   3. Xử lý ở đâu?        -> Controller.tenHam
//
// BẢNG TÓM TẮT PHÂN QUYỀN (rất hay bị hỏi khi bảo vệ):
//   ┌─────────────┬──────────────────────────────────────────────────────────┐
//   │ CÔNG KHAI   │ /login /register /getProduct /getType /getDetailProduct  │
//   │ (ai cũng gọi)│ /Tintuc(GET) /comments/:idsp(GET) /voucher/validate      │
//   ├─────────────┼──────────────────────────────────────────────────────────┤
//   │ requireAuth │ /getProfile /updateProfile /updatepassword /order        │
//   │ (đã đăng nhập)│ /favorites/* /comments/:idsp(POST) /comment/:id(DELETE) │
//   ├─────────────┼──────────────────────────────────────────────────────────┤
//   │ requireAdmin│ /stats /users/* /Type(POST,PUT,DELETE) /Product(C-U-D)   │
//   │ (chỉ Admin) │ /getProductinadmin /getOrderAdmin /Tintuc(C-U-D)          │
//   └─────────────┴──────────────────────────────────────────────────────────┘
//
// ⚠️ CHÚ Ý: bảo vệ route ở BACKEND mới là bảo vệ thật. ProtectedRoute bên React
//    chỉ giấu giao diện — người dùng có thể gọi thẳng API bằng Postman.
// ============================================================================

// router.js

"use strict";
const multer = require("multer");
const express = require("express");
const path = require("path");
const ProductsController = require("./Controller/ProductController");
const AdminController = require("./Controller/AdminController");
const UserFeaturesController = require("./Controller/UserFeaturesController");
const MenuOptionController = require("./Controller/MenuOptionController");
const { requireAuth, requireAdmin } = require("./middleware/auth");

module.exports = function (app) {
  // --- CẤU HÌNH LƯU TRỮ ẢNH ------------------------------------------------
  // uploadDir: nơi thực sự lưu ảnh admin upload (ảnh sản phẩm & tin tức)
  const uploadDir = path.resolve(__dirname, "..", "hinhanhmonan");
  const fallbackDir = path.resolve(__dirname, "..", "assets"); // thư mục ảnh dự phòng (dữ liệu cũ)
  const newsDir = path.resolve(__dirname, "..", "img", "news"); // (khai báo sẵn, hiện chưa dùng tới)

  // multer = middleware xử lý upload file multipart/form-data
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadDir); // Lưu ảnh vào thư mục hinhanhmonan
    },
    filename: function (req, file, cb) {
      // Đặt tên = timestamp + đuôi file gốc, ví dụ 1782640071934.png
      // Mục đích: tránh 2 file trùng tên ghi đè lên nhau.
      // ⚠️ Chưa lọc loại file (có thể upload .exe) và chưa giới hạn dung lượng.
      //    Cải tiến: multer({ storage, limits:{fileSize:5*1024*1024}, fileFilter })
      cb(null, Date.now() + path.extname(file.originalname));
    },
  });

  const upload = multer({ storage: storage });

  // --- PHỤC VỤ FILE TĨNH ---------------------------------------------------
  // Nhờ 2 dòng này, ảnh trong ổ đĩa truy cập được qua URL:
  //   ổ đĩa: Food_Be/hinhanhmonan/1782640071934.png
  //   URL  : http://localhost:3000/assets/1782640071934.png
  // Frontend ghép URL này trong Components/Common/imageUrl.js
  app.use("/assets", express.static(uploadDir));
  app.use("/assets", express.static(fallbackDir)); // nếu không thấy ở thư mục 1 thì tìm tiếp ở đây
  app.use("/img", express.static(path.resolve(__dirname, "..", "img")));

  // --- THỐNG KÊ DASHBOARD (chỉ Admin) --------------------------------------
  app.route("/stats").get(requireAdmin, AdminController.getStats);

  //cac route
  // --- QUẢN LÝ TÀI KHOẢN (CRUD, chỉ Admin) ---------------------------------
  // Tương ứng màn hình Pages/Admin/Accounts/UserTable.jsx
  //taikhoan (chỉ Admin)
  app.route("/users").get(requireAdmin, AdminController.getUsers);
  app.route("/users").post(requireAdmin, AdminController.postUsers);
  app.route("/users/:id").put(requireAdmin, AdminController.updateUsers);
  app.route("/users/:id").delete(requireAdmin, AdminController.deleteUsers);

  // Lấy TẤT CẢ đơn hàng kèm chi tiết (màn Admin/Donhang/OrdersManagerment.jsx)
  app.route("/getOrderAdmin").get(requireAdmin, AdminController.getOrderAdmin);

  ///
  // --- LOẠI SẢN PHẨM (bảng Type) -------------------------------------------
  // GET công khai (khách cần thấy danh mục để lọc thực đơn),
  // còn thêm/sửa/xóa thì bắt buộc Admin.
  //loai san pham

  //hien thi
  app.route("/getType").get(ProductsController.getType);
  //them
  app.route("/Type").post(requireAdmin, AdminController.createType);
  //sua
  app.route("/Type/:id").put(requireAdmin, AdminController.updateType);
  //xoa
  app.route("/Type/:id").delete(requireAdmin, AdminController.deleteType);

  // --- SIZE & TOPPING ------------------------------------------------------
  app.route("/menu-options").get(MenuOptionController.getMenuOptions);
  for (const [path, table] of [["/sizes", "Size"], ["/toppings", "Topping"]]) {
    const { create, update, remove } = MenuOptionController.crudFor(table);
    app.route(path).post(requireAdmin, create);
    app.route(`${path}/:id`).put(requireAdmin, update).delete(requireAdmin, remove);
  }
  ///

  // --- SẢN PHẨM ------------------------------------------------------------
  // Có 2 endpoint đọc sản phẩm khác nhau, KHÁC NHAU Ở DỮ LIỆU TRẢ VỀ:
  //   /getProduct        (công khai) -> SanPham JOIN Type   : đủ cho trang thực đơn
  //   /getProductinadmin (Admin)     -> thêm SanPhamChiTiet : có mô tả, thương hiệu
  //San pham

  //client
  app.route("/getProduct").get(ProductsController.getProduct);
  //

  //server
  //hien thi san pham
  app
    .route("/getProductinadmin")
    .get(requireAdmin, AdminController.getProducts);
  //them san pham
  // upload.single("hinhanh") chạy TRƯỚC controller: nó tách file ảnh ra req.file,
  // các trường text còn lại nằm ở req.body. Tên "hinhanh" phải khớp
  // formData.append("hinhanh", ...) ở Components/Product/AddProduct.jsx
  app
    .route("/Product")
    .post(requireAdmin, upload.single("hinhanh"), AdminController.createProduct);
  //sua san pham
  app
    .route("/Product/:idsp")
    .put(requireAdmin, upload.single("hinhanh"), AdminController.updateProduct);
  //xoa san pham
  app
    .route("/Product/:idsp")
    .delete(requireAdmin, AdminController.deleteProduct);
  ///

  //Tintuc
  //Hien thị tin tức

  app.route("/Tintuc").get(ProductsController.getTintuc);

  //Them
  app
    .route("/Tintuc")
    .post(requireAdmin, upload.single("hinhanh"), AdminController.postTinTuc);
  //Sua
  app
    .route("/Tintuc/:id")
    .put(requireAdmin, upload.single("hinhanh"), AdminController.updateTinTuc);
  //xoa
  app.route("/Tintuc/:id").delete(requireAdmin, AdminController.deleteTinTuc);
  ///
  //
  // --- XÁC THỰC ------------------------------------------------------------
  // 2 cổng đăng nhập tách biệt:
  //   /login      -> mọi vai trò, trả kèm idnguoidung (FE cần để xóa bình luận của mình)
  //   /loginAdmin -> CHẶN role "Customer" ngay tại controller
  //Dang nhập
  app.route("/login").post(ProductsController.Login);
  //Dang ki
  app.route("/register").post(ProductsController.register);
  //

  // --- HỒ SƠ NGƯỜI DÙNG & ĐƠN HÀNG -----------------------------------------
  app.route("/getDetailProduct").get(ProductsController.getDetailProduct);
  app.route("/getProfile").get(requireAuth, ProductsController.getProfile);
  app
    .route("/updateProfile")
    .post(requireAuth, ProductsController.updateProfile);
  app
    .route("/updatepassword")
    .post(requireAuth, ProductsController.updatepassword);
  // Đặt hàng: ghi 1 dòng DonHang + N dòng DonHangChiTiet
  app.route("/order").post(requireAuth, ProductsController.postOrder);

  // User hủy đơn / Admin đổi trạng thái — cần đăng nhập
  // Quyền sở hữu đơn (403) và bước chuyển hợp lệ (409) được kiểm tra trong
  // updateOrderbyId, vì phải đọc đơn từ database mới biết.
  app
    .route("/order/:iddonhang")
    .put(requireAuth, ProductsController.updateOrderbyId);
  // Trả về đơn của người đang đăng nhập (theo token), bỏ qua giá trị :name.
  app.route("/order/:name").get(requireAuth, ProductsController.getOrder);
  app.route("/loginAdmin").post(AdminController.LoginAdmin);

  // --- 3 TÍNH NĂNG MỞ RỘNG (UserFeaturesController) ------------------------
  // Yêu thích: id người dùng LẤY TỪ TOKEN (req.user) nên an toàn, không thể
  // giả mạo thêm/xóa yêu thích hộ người khác.
  // Yêu thích (cần đăng nhập)
  app.route("/favorites").get(requireAuth, UserFeaturesController.getFavorites);
  app
    .route("/favorites/:idsp")
    .post(requireAuth, UserFeaturesController.addFavorite);
  app
    .route("/favorites/:idsp")
    .delete(requireAuth, UserFeaturesController.removeFavorite);

  // Mã giảm giá: chỉ KIỂM TRA + tính số tiền giảm, KHÔNG lưu lịch sử sử dụng
  // => 1 mã dùng lại vô hạn lần. Đây là giới hạn đã biết của phiên bản này.
  // Mã giảm giá
  app.route("/voucher/validate").post(UserFeaturesController.validateVoucher);

  // Bình luận: đọc thì công khai, viết/xóa thì phải đăng nhập.
  // Quy tắc xóa nằm trong controller: user chỉ xóa bình luận của mình, Admin xóa được hết.
  // Bình luận / Đánh giá sản phẩm
  app.route("/comments/:idsp").get(UserFeaturesController.getComments);
  app
    .route("/comments/:idsp")
    .post(requireAuth, UserFeaturesController.addComment);
  app
    .route("/comment/:idbinhluan")
    .delete(requireAuth, UserFeaturesController.deleteComment);
};
