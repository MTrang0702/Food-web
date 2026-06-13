// router.js

"use strict";
const multer = require("multer");
const express = require("express");
const path = require("path");
const ProductsController = require("./Controller/ProductController");
const AdminController = require("./Controller/AdminController");
const UserFeaturesController = require("./Controller/UserFeaturesController");
const { requireAuth, requireAdmin } = require("./middleware/auth");

module.exports = function (app) {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, "assets/"); // Thư mục lưu trữ tệp
    },
    filename: function (req, file, cb) {
      cb(null, Date.now() + path.extname(file.originalname)); // Đặt tên tệp
    },
  });

  const upload = multer({ storage: storage });
  // Sử dụng middleware để phục vụ file tĩnh từ thư mục 'assets'
  app.use("/assets", express.static("assets"));

  app.route("/stats").get(requireAdmin, AdminController.getStats);

  //cac route
  //taikhoan (chỉ Admin)
  app.route("/users").get(requireAdmin, AdminController.getUsers);
  app.route("/users").post(requireAdmin, AdminController.postUsers);
  app.route("/users/:id").put(requireAdmin, AdminController.updateUsers);
  app.route("/users/:id").delete(requireAdmin, AdminController.deleteUsers);

  app.route("/getOrderAdmin").get(requireAdmin, AdminController.getOrderAdmin);

  ///
  //loai san pham

  //hien thi
  app.route("/getType").get(ProductsController.getType);
  //them
  app.route("/Type").post(requireAdmin, AdminController.createType);
  //sua
  app.route("/Type/:id").put(requireAdmin, AdminController.updateType);
  //xoa
  app.route("/Type/:id").delete(requireAdmin, AdminController.deleteType);
  ///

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
  //Dang nhập
  app.route("/login").post(ProductsController.Login);
  //Dang ki
  app.route("/register").post(ProductsController.register);
  //

  app.route("/getDetailProduct").get(ProductsController.getDetailProduct);
  app.route("/getProfile").get(requireAuth, ProductsController.getProfile);
  app
    .route("/updateProfile")
    .post(requireAuth, ProductsController.updateProfile);
  app
    .route("/updatepassword")
    .post(requireAuth, ProductsController.updatepassword);
  app.route("/order").post(requireAuth, ProductsController.postOrder);

  // User hủy đơn / Admin đổi trạng thái — cần đăng nhập
  app
    .route("/order/:iddonhang")
    .put(requireAuth, ProductsController.updateOrderbyId);
  app.route("/order/:name").get(requireAuth, ProductsController.getOrder);
  app.route("/loginAdmin").post(AdminController.LoginAdmin);

  // Yêu thích (cần đăng nhập)
  app.route("/favorites").get(requireAuth, UserFeaturesController.getFavorites);
  app
    .route("/favorites/:idsp")
    .post(requireAuth, UserFeaturesController.addFavorite);
  app
    .route("/favorites/:idsp")
    .delete(requireAuth, UserFeaturesController.removeFavorite);

  // Mã giảm giá
  app.route("/voucher/validate").post(UserFeaturesController.validateVoucher);

  // Bình luận / Đánh giá sản phẩm
  app.route("/comments/:idsp").get(UserFeaturesController.getComments);
  app
    .route("/comments/:idsp")
    .post(requireAuth, UserFeaturesController.addComment);
  app
    .route("/comment/:idbinhluan")
    .delete(requireAuth, UserFeaturesController.deleteComment);
};
