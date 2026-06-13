-- ============================================================
-- Migration: FoodWeb -> Sweet House (app bán đồ ngọt)
-- Giữ layout Highland, ảnh dùng CDN Highland.
-- Chạy: mysql -u root -p -D foodstore < migration_sweet.sql
-- ============================================================
USE FoodStore;
SET NAMES utf8mb4;

-- 1. Danh mục đồ ngọt
UPDATE `Type` SET type_name = 'Trà & Trà sữa'   WHERE idType = 1;
UPDATE `Type` SET type_name = 'Bánh ngọt'        WHERE idType = 2;
UPDATE `Type` SET type_name = 'Đá xay & Cà phê ngọt' WHERE idType = 3;
UPDATE `Type` SET type_name = 'Tráng miệng'      WHERE idType = 4;
UPDATE `Type` SET type_name = 'Combo ngọt'       WHERE idType = 5;
DELETE FROM `Type` WHERE idType = 6;

-- 2. Sản phẩm đồ ngọt (ảnh: CDN Highland)
SET @cdn = 'https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/';
SET @caramel = 'https://www.highlandscoffee.com.vn/vnt_upload/product/04_2023/New_product/thumbs/270_crop_HLC_New_logo_5.1_Products__CARAMEL_MACCHIATTO.jpg';

UPDATE SanPham SET tensp='Trà Sen Vàng Củ Năng', hinhanh=CONCAT(@cdn,'270_crop_TSV_CU_NANG.jpg'), idType=1, giaban=45000, soluong=100 WHERE idsp=1;
UPDATE SanPham SET tensp='Trà Xanh Đậu Đỏ', hinhanh=CONCAT(@cdn,'270_crop_TRA_XANH_DAU_DO.jpg'), idType=1, giaban=45000, soluong=100 WHERE idsp=2;
UPDATE SanPham SET tensp='Trà Thạch Vải', hinhanh=CONCAT(@cdn,'270_crop_TRA_THACH_VAI_1.jpg'), idType=1, giaban=45000, soluong=100 WHERE idsp=3;
UPDATE SanPham SET tensp='Trà Thạch Đào', hinhanh=CONCAT(@cdn,'270_crop_TRA_THACH_DAO_1.jpg'), idType=1, giaban=45000, soluong=100 WHERE idsp=4;
UPDATE SanPham SET tensp='Trà Thanh Đào', hinhanh=CONCAT(@cdn,'270_crop_TRA_THANH_DAO.jpg'), idType=1, giaban=45000, soluong=100 WHERE idsp=5;
UPDATE SanPham SET tensp='Trà Sữa Trân Châu Đường Đen', hinhanh=CONCAT(@cdn,'270_crop_BAC_SIU_1.jpg'), idType=1, giaban=49000, soluong=100 WHERE idsp=6;
UPDATE SanPham SET tensp='Trà Sữa Matcha', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_TRA_XANH.jpg'), idType=1, giaban=49000, soluong=100 WHERE idsp=7;
UPDATE SanPham SET tensp='Trà Sữa Khoai Môn', hinhanh=CONCAT(@cdn,'270_crop_TSV_CU_NANG.jpg'), idType=1, giaban=49000, soluong=100 WHERE idsp=8;

UPDATE SanPham SET tensp='Freeze Sô-cô-la', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_CHOCOLATE.jpg'), idType=3, giaban=69000, soluong=100 WHERE idsp=9;
UPDATE SanPham SET tensp='Freeze Cookie & Cream', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_COOKIES.jpg'), idType=3, giaban=69000, soluong=100 WHERE idsp=10;
UPDATE SanPham SET tensp='Freeze Trà Xanh', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_TRA_XANH.jpg'), idType=3, giaban=55000, soluong=100 WHERE idsp=11;
UPDATE SanPham SET tensp='Classic Phin Freeze', hinhanh=CONCAT(@cdn,'270_crop_CLASSIC_PHIN_FREEZE.jpg'), idType=3, giaban=55000, soluong=100 WHERE idsp=12;
UPDATE SanPham SET tensp='Tắc Đá Xay', hinhanh=CONCAT(@cdn,'270_crop_TAC_DA_XAY.jpg'), idType=3, giaban=45000, soluong=100 WHERE idsp=13;
UPDATE SanPham SET tensp='Caramel Macchiato', hinhanh=@caramel, idType=3, giaban=59000, soluong=100 WHERE idsp=14;
UPDATE SanPham SET tensp='Bạc Xỉu Caramel', hinhanh=CONCAT(@cdn,'270_crop_BAC_SIU_1.jpg'), idType=3, giaban=49000, soluong=100 WHERE idsp=15;
UPDATE SanPham SET tensp='Latte Hạt Dẻ', hinhanh=CONCAT(@cdn,'270_crop_LATTE_DA.jpg'), idType=3, giaban=59000, soluong=100 WHERE idsp=16;
UPDATE SanPham SET tensp='Cappuccino Caramel', hinhanh=CONCAT(@cdn,'270_crop_CAPPU_DA_1.jpg'), idType=3, giaban=59000, soluong=100 WHERE idsp=17;
UPDATE SanPham SET tensp='Americano Vani', hinhanh=CONCAT(@cdn,'270_crop_AMERICANO_DA.jpg'), idType=3, giaban=49000, soluong=100 WHERE idsp=18;

UPDATE SanPham SET tensp='Bánh Croissant Bơ', hinhanh=CONCAT(@cdn,'270_crop_CROISAINT.jpg'), idType=2, giaban=29000, soluong=80 WHERE idsp=19;
UPDATE SanPham SET tensp='Bánh Croissant Sô-cô-la', hinhanh=CONCAT(@cdn,'270_crop_CROISAINT.jpg'), idType=2, giaban=35000, soluong=80 WHERE idsp=20;
UPDATE SanPham SET tensp='Bánh Muffin Việt Quất', hinhanh=CONCAT(@cdn,'270_crop_CROISAINT.jpg'), idType=2, giaban=32000, soluong=80 WHERE idsp=21;
UPDATE SanPham SET tensp='Bánh Brownie Sô-cô-la', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_CHOCOLATE.jpg'), idType=2, giaban=35000, soluong=80 WHERE idsp=22;
UPDATE SanPham SET tensp='Bánh Phô Mai Nướng', hinhanh=CONCAT(@cdn,'270_crop_CROISAINT.jpg'), idType=2, giaban=39000, soluong=80 WHERE idsp=23;
UPDATE SanPham SET tensp='Cookie Bơ Hạnh Nhân', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_COOKIES.jpg'), idType=2, giaban=25000, soluong=80 WHERE idsp=24;

UPDATE SanPham SET tensp='Pudding Caramel', hinhanh=@caramel, idType=4, giaban=30000, soluong=60 WHERE idsp=25;
UPDATE SanPham SET tensp='Tiramisu', hinhanh=CONCAT(@cdn,'270_crop_CAPPU_DA_1.jpg'), idType=4, giaban=52000, soluong=60 WHERE idsp=26;
UPDATE SanPham SET tensp='Bánh Flan Cà Phê', hinhanh=CONCAT(@cdn,'270_crop_BAC_SIU_1.jpg'), idType=4, giaban=28000, soluong=60 WHERE idsp=27;
UPDATE SanPham SET tensp='Chè Khúc Bạch', hinhanh=CONCAT(@cdn,'270_crop_TRA_THACH_VAI_1.jpg'), idType=4, giaban=35000, soluong=60 WHERE idsp=28;

UPDATE SanPham SET tensp='Combo Ngọt Ngào: Freeze + Croissant', hinhanh=CONCAT(@cdn,'270_crop_FREEZE_COOKIES.jpg'), idType=5, giaban=89000, soluong=50 WHERE idsp=29;
UPDATE SanPham SET tensp='Combo Trà Chiều: Trà + Bánh', hinhanh=CONCAT(@cdn,'270_crop_TSV_CU_NANG.jpg'), idType=5, giaban=79000, soluong=50 WHERE idsp=30;

-- 3. Mô tả sản phẩm
DELETE FROM SanPhamChiTiet;
INSERT INTO SanPhamChiTiet (idsp, motasanpham, thuonghieu) VALUES
(1,'Trà sen thanh mát kết hợp củ năng giòn ngọt, vị ngọt dịu tự nhiên từ sen tươi.','Sweet House'),
(2,'Trà xanh thơm nhẹ hòa quyện đậu đỏ bùi ngọt, món ngọt giải nhiệt được yêu thích.','Sweet House'),
(3,'Trà đen ướp hương vải, kèm thạch vải dai ngọt mọng nước.','Sweet House'),
(4,'Trà đào thơm lừng cùng thạch đào giòn ngọt, vị ngọt thanh dễ uống.','Sweet House'),
(5,'Trà thanh đào chua ngọt hài hòa, tươi mát cho ngày dài năng lượng.','Sweet House'),
(6,'Trà sữa béo thơm cùng trân châu đường đen dẻo dai, ngọt đậm đà.','Sweet House'),
(7,'Trà sữa matcha Nhật Bản đắng nhẹ quyện sữa ngọt béo mịn màng.','Sweet House'),
(8,'Trà sữa khoai môn tím mộng mơ, bùi bùi ngọt ngào khó cưỡng.','Sweet House'),
(9,'Đá xay sô-cô-la đậm vị ca cao, phủ kem tươi ngọt béo mát lạnh.','Sweet House'),
(10,'Đá xay cookie giòn tan hòa kem tươi, ngọt ngào từng ngụm.','Sweet House'),
(11,'Đá xay trà xanh mát lạnh, đắng dịu quyện kem ngọt mềm mịn.','Sweet House'),
(12,'Đá xay cà phê phin truyền thống, vị ngọt caramel quyến rũ.','Sweet House'),
(13,'Tắc đá xay chua ngọt sảng khoái, giải nhiệt tức thì.','Sweet House'),
(14,'Espresso quyện sốt caramel ngọt thơm, lớp bọt sữa mềm mịn.','Sweet House'),
(15,'Bạc xỉu béo ngậy thêm sốt caramel ngọt lịm, dành cho hội hảo ngọt.','Sweet House'),
(16,'Latte thơm hương hạt dẻ rang, ngọt nhẹ ấm áp.','Sweet House'),
(17,'Cappuccino bọt sữa dày mịn, rưới caramel ngọt thơm.','Sweet House'),
(18,'Americano pha si-rô vani ngọt dịu, đậm đà tỉnh táo.','Sweet House'),
(19,'Croissant bơ Pháp nướng vàng giòn, thơm lừng từng lớp bánh.','Sweet House'),
(20,'Croissant nhân sô-cô-la tan chảy, ngọt đắng cân bằng.','Sweet House'),
(21,'Muffin mềm ẩm điểm việt quất mọng nước chua ngọt.','Sweet House'),
(22,'Brownie sô-cô-la đậm đặc, mềm ẩm bên trong, giòn nhẹ bên ngoài.','Sweet House'),
(23,'Bánh phô mai nướng vàng ươm, béo mặn ngọt hòa quyện.','Sweet House'),
(24,'Cookie bơ giòn rụm rắc hạnh nhân lát rang thơm.','Sweet House'),
(25,'Pudding caramel mềm mượt, lớp caramel đắng nhẹ ngọt sâu.','Sweet House'),
(26,'Tiramisu chuẩn Ý: mascarpone béo mịn, cà phê thơm nồng, ca cao đắng nhẹ.','Sweet House'),
(27,'Bánh flan trứng sữa mịn màng phủ sốt cà phê thơm đắng dịu.','Sweet House'),
(28,'Chè khúc bạch hạnh nhân thanh mát, kèm vải ngọt và thạch giòn.','Sweet House'),
(29,'Một ly Freeze tùy chọn + croissant bơ — cặp đôi ngọt ngào tiết kiệm.','Sweet House'),
(30,'Trà thơm + bánh ngọt tùy chọn cho buổi trà chiều trọn vẹn.','Sweet House');

-- 4. Bảng yêu thích
CREATE TABLE IF NOT EXISTS `Favorites` (
  `idfav`       INT NOT NULL AUTO_INCREMENT,
  `idnguoidung` INT NOT NULL,
  `idsp`        INT NOT NULL,
  `created_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idfav`),
  UNIQUE KEY `uq_user_product` (`idnguoidung`,`idsp`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`idnguoidung`) REFERENCES `User`(`idnguoidung`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_sp`   FOREIGN KEY (`idsp`) REFERENCES `SanPham`(`idsp`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Bảng mã giảm giá
CREATE TABLE IF NOT EXISTS `Voucher` (
  `idvoucher`     INT NOT NULL AUTO_INCREMENT,
  `code`          VARCHAR(50) NOT NULL UNIQUE,
  `mota`          VARCHAR(255) DEFAULT NULL,
  `phantram`      INT NOT NULL DEFAULT 0,          -- giảm theo %
  `giamtoida`     DECIMAL(12,0) NOT NULL DEFAULT 0, -- 0 = không giới hạn
  `dontoithieu`   DECIMAL(12,0) NOT NULL DEFAULT 0,
  `hethan`        DATE DEFAULT NULL,
  `active`        TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`idvoucher`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Voucher` (code, mota, phantram, giamtoida, dontoithieu, hethan, active) VALUES
('SWEET10', 'Giảm 10% cho mọi đơn hàng', 10, 30000, 0, '2027-12-31', 1),
('NGOT20',  'Giảm 20% đơn từ 150.000đ', 20, 60000, 150000, '2027-12-31', 1),
('TRACHIEU', 'Giảm 15% đơn từ 100.000đ', 15, 40000, 100000, '2027-12-31', 1)
ON DUPLICATE KEY UPDATE mota = VALUES(mota);

-- 6. Bảng bình luận / đánh giá sản phẩm
CREATE TABLE IF NOT EXISTS `BinhLuan` (
  `idbinhluan`   INT NOT NULL AUTO_INCREMENT,
  `idsp`         INT NOT NULL,
  `idnguoidung`  INT NOT NULL,
  `tennguoidung` VARCHAR(100) DEFAULT NULL,
  `noidung`      TEXT NOT NULL,
  `sao`          TINYINT NOT NULL DEFAULT 5,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idbinhluan`),
  KEY `idx_binhluan_sp` (`idsp`),
  CONSTRAINT `fk_bl_sp`   FOREIGN KEY (`idsp`) REFERENCES `SanPham`(`idsp`) ON DELETE CASCADE,
  CONSTRAINT `fk_bl_user` FOREIGN KEY (`idnguoidung`) REFERENCES `User`(`idnguoidung`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
