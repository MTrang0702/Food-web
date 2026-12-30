-- ============================================================
-- FoodWeb - FoodStore Database Schema
-- Đồ án tốt nghiệp: Thiết kế website bán đồ ăn Foodweb
-- Sinh viên: Nguyễn Thị Minh Trang - MSSV: 20210692P
-- ============================================================

CREATE DATABASE IF NOT EXISTS FoodStore
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE FoodStore;

-- ============================================================
-- 1. Bảng phân loại món ăn (Type)
-- ============================================================
CREATE TABLE IF NOT EXISTS `Type` (
  `idType`    INT          NOT NULL AUTO_INCREMENT,
  `type_name` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`idType`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 2. Bảng sản phẩm (SanPham)
-- ============================================================
CREATE TABLE IF NOT EXISTS `SanPham` (
  `idsp`     INT            NOT NULL AUTO_INCREMENT,
  `tensp`    VARCHAR(200)   NOT NULL,
  `hinhanh`  VARCHAR(255)   DEFAULT NULL,
  `soluong`  INT            NOT NULL DEFAULT 0,
  `idType`   INT            DEFAULT NULL,
  `giaban`   DECIMAL(12, 0) NOT NULL DEFAULT 0,
  PRIMARY KEY (`idsp`),
  CONSTRAINT `fk_sanpham_type`
    FOREIGN KEY (`idType`) REFERENCES `Type` (`idType`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 3. Bảng chi tiết sản phẩm (SanPhamChiTiet)
-- ============================================================
CREATE TABLE IF NOT EXISTS `SanPhamChiTiet` (
  `idchitiet`   INT  NOT NULL AUTO_INCREMENT,
  `idsp`        INT  NOT NULL,
  `motasanpham` TEXT DEFAULT NULL,
  `thuonghieu`  VARCHAR(200) DEFAULT NULL,
  PRIMARY KEY (`idchitiet`),
  CONSTRAINT `fk_chitiet_sanpham`
    FOREIGN KEY (`idsp`) REFERENCES `SanPham` (`idsp`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 4. Bảng người dùng (User)
-- ============================================================
CREATE TABLE IF NOT EXISTS `User` (
  `idnguoidung` INT          NOT NULL AUTO_INCREMENT,
  `email`       VARCHAR(150) NOT NULL UNIQUE,
  `password`    VARCHAR(255) NOT NULL,
  `ten`         VARCHAR(100) NOT NULL,
  `tuoi`        INT          DEFAULT NULL,
  `gioitinh`    VARCHAR(10)  DEFAULT NULL,
  `ngaysinh`    DATE         DEFAULT NULL,
  `sdt`         VARCHAR(15)  DEFAULT NULL,
  `role`        ENUM('Admin','Customer') NOT NULL DEFAULT 'Customer',
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idnguoidung`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 5. Bảng tin tức (TinTuc)
-- ============================================================
CREATE TABLE IF NOT EXISTS `TinTuc` (
  `idTintuc`  INT          NOT NULL AUTO_INCREMENT,
  `name`      VARCHAR(255) NOT NULL,
  `hinhanh`   VARCHAR(255) DEFAULT NULL,
  `day`       VARCHAR(20)  DEFAULT NULL,
  `hour`      VARCHAR(10)  DEFAULT NULL,
  `created_at` TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idTintuc`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 6. Bảng đơn hàng (DonHang)
-- ============================================================
CREATE TABLE IF NOT EXISTS `DonHang` (
  `iddonhang`     INT            NOT NULL AUTO_INCREMENT,
  `idnguoidung`   INT            NOT NULL,
  `solongsanpham` INT            NOT NULL DEFAULT 0,
  `tongtien`      DECIMAL(15, 0) NOT NULL DEFAULT 0,
  `trangthai`     VARCHAR(50)    NOT NULL DEFAULT 'Chờ xác nhận',
  `diachinhan`    VARCHAR(255)   DEFAULT NULL,
  `tennguoinhan`  VARCHAR(100)   DEFAULT NULL,
  `sdtnguoinhan`  VARCHAR(15)    DEFAULT NULL,
  `da_tru_kho`    TINYINT(1)     NOT NULL DEFAULT 0, -- 1 = đơn đang giữ hàng trong kho
  `created_at`    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`iddonhang`),
  CONSTRAINT `fk_donhang_user`
    FOREIGN KEY (`idnguoidung`) REFERENCES `User` (`idnguoidung`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 7. Bảng chi tiết đơn hàng (DonHangChiTiet)
-- ============================================================
CREATE TABLE IF NOT EXISTS `DonHangChiTiet` (
  `iddonhangchitiet` INT            NOT NULL AUTO_INCREMENT,
  `iddonhang`        INT            NOT NULL,
  `idsp`             INT            DEFAULT NULL,
  `hinhanh`          VARCHAR(255)   DEFAULT NULL,
  `tensanpham`       VARCHAR(200)   NOT NULL,
  `price`            DECIMAL(12, 0) NOT NULL DEFAULT 0,
  `Quantity`         INT            NOT NULL DEFAULT 1,
  `created_at`       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`iddonhangchitiet`),
  CONSTRAINT `fk_chitietdh_donhang`
    FOREIGN KEY (`iddonhang`) REFERENCES `DonHang` (`iddonhang`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_chitietdh_sanpham`
    FOREIGN KEY (`idsp`) REFERENCES `SanPham` (`idsp`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Dữ liệu mẫu (Seed Data)
-- Bảng Size, Topping được backend tự tạo khi khởi động (Food_Be/api/schema.js)
-- ============================================================

-- Loại món ăn
INSERT INTO `Type` (`type_name`) VALUES
  ('Đồ uống'),
  ('Bánh & Snack'),
  ('Món chính'),
  ('Tráng miệng');

-- Tài khoản Admin mặc định
-- password: 123 (đã hash bằng bcrypt)
INSERT INTO `User` (`email`, `password`, `ten`, `role`) VALUES
  ('adminadmin@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'Admin');

-- Lưu ý: Hash trên là bcrypt của chuỗi "password".
-- Để dùng mật khẩu "123" như README, hãy chạy lệnh:
--   node -e "const b=require('bcryptjs'); b.hash('123',10,(e,h)=>console.log(h))"
-- rồi thay thế giá trị hash ở trên.
