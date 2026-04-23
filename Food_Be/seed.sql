-- ============================================================
-- FoodWeb - Seed data (demo)
-- Target DB: FoodStore (MySQL)
-- Usage:
--   mysql -u root -p < seed.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS FoodStore
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE FoodStore;

SET SQL_SAFE_UPDATES = 0;
SET FOREIGN_KEY_CHECKS = 0;

START TRANSACTION;

-- Clean existing data (order matters)
TRUNCATE TABLE DonHangChiTiet;
TRUNCATE TABLE DonHang;
TRUNCATE TABLE SanPhamChiTiet;
TRUNCATE TABLE SanPham;
TRUNCATE TABLE TinTuc;
TRUNCATE TABLE User;
TRUNCATE TABLE Type;

-- ============================================================
-- 1) Type (6)
-- ============================================================
INSERT INTO `Type` (`idType`, `type_name`) VALUES
  (1, 'Đồ uống'),
  (2, 'Bánh & Snack'),
  (3, 'Món chính'),
  (4, 'Tráng miệng'),
  (5, 'Combo'),
  (6, 'Đồ chay');

-- ============================================================
-- 2) Users (6)
-- NOTE: password hash below is bcrypt for "password"
-- ============================================================
INSERT INTO `User` (`idnguoidung`, `email`, `password`, `ten`, `tuoi`, `gioitinh`, `ngaysinh`, `sdt`, `role`) VALUES
  (1, 'adminadmin@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', NULL, NULL, NULL, NULL, 'Admin'),
  (2, 'customer1@gmail.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khách 01', 22, 'Nữ',  '2004-03-11', '0900000001', 'Customer'),
  (3, 'customer2@gmail.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khách 02', 24, 'Nam', '2002-07-19', '0900000002', 'Customer'),
  (4, 'customer3@gmail.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khách 03', 27, 'Nữ',  '1999-12-02', '0900000003', 'Customer'),
  (5, 'customer4@gmail.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khách 04', 30, 'Nam', '1996-09-25', '0900000004', 'Customer'),
  (6, 'customer5@gmail.com',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Khách 05', 21, 'Nữ',  '2005-01-08', '0900000005', 'Customer');

-- ============================================================
-- 3) Products (30)
-- ============================================================
INSERT INTO `SanPham` (`idsp`, `tensp`, `hinhanh`, `soluong`, `idType`, `giaban`) VALUES
  (1,  'Phin Sữa Đá',                 '/img/products/phin-sua-da.jpg',                 120, 1, 29000),
  (2,  'Phin Đen Đá',                 '/img/products/phin-den-da.jpg',                 140, 1, 25000),
  (3,  'Bạc Xỉu',                     '/img/products/bac-xiu.jpg',                     90,  1, 32000),
  (4,  'Cold Brew Cam',               '/img/products/cold-brew-cam.jpg',               70,  1, 45000),
  (5,  'Trà Đào Cam Sả',              '/img/products/tra-dao-cam-sa.jpg',              85,  1, 42000),
  (6,  'Trà Sen Vàng',                '/img/products/tra-sen-vang.jpg',                80,  1, 40000),
  (7,  'Cà phê sữa nóng',             '/img/products/ca-phe-sua-nong.jpg',             60,  1, 29000),
  (8,  'Americano',                   '/img/products/americano.jpg',                   75,  1, 39000),
  (9,  'Latte',                       '/img/products/latte.jpg',                       65,  1, 45000),
  (10, 'Cappuccino',                  '/img/products/cappuccino.jpg',                  55,  1, 45000),

  (11, 'Bánh Mì Gà Xé',               '/img/products/banh-mi-ga-xe.jpg',               50,  3, 39000),
  (12, 'Bánh Mì Thịt Nướng',          '/img/products/banh-mi-thit-nuong.jpg',          45,  3, 42000),
  (13, 'Mì Ý Sốt Bò Bằm',             '/img/products/mi-y-bo-bam.jpg',                 40,  3, 69000),
  (14, 'Cơm Gà Xối Mỡ',               '/img/products/com-ga-xoi-mo.jpg',               35,  3, 75000),
  (15, 'Cơm Sườn Nướng',              '/img/products/com-suon-nuong.jpg',              38,  3, 79000),
  (16, 'Salad Ức Gà',                 '/img/products/salad-uc-ga.jpg',                 30,  3, 65000),
  (17, 'Bún Bò Huế',                  '/img/products/bun-bo-hue.jpg',                  28,  3, 72000),
  (18, 'Phở Bò',                      '/img/products/pho-bo.jpg',                      25,  3, 75000),
  (19, 'Cơm Chiên Hải Sản',           '/img/products/com-chien-hai-san.jpg',           22,  3, 85000),
  (20, 'Gà Rán (2 miếng)',            '/img/products/ga-ran-2-mieng.jpg',              60,  3, 59000),

  (21, 'Bánh Croissant Bơ',           '/img/products/croissant-bo.jpg',                80,  2, 35000),
  (22, 'Bánh Sừng Trâu Chocolate',    '/img/products/croissant-choco.jpg',             70,  2, 39000),
  (23, 'Bánh Muffin Việt Quất',       '/img/products/muffin-viet-quat.jpg',            65,  2, 32000),
  (24, 'Bánh Brownie',                '/img/products/brownie.jpg',                     55,  2, 35000),
  (25, 'Snack Khoai Tây',             '/img/products/snack-khoai-tay.jpg',             120, 2, 25000),

  (26, 'Pudding Caramel',             '/img/products/pudding-caramel.jpg',             90,  4, 30000),
  (27, 'Tiramisu',                    '/img/products/tiramisu.jpg',                    45,  4, 52000),
  (28, 'Bánh Flan',                   '/img/products/banh-flan.jpg',                   75,  4, 28000),

  (29, 'Combo Sáng: Phin + Bánh',     '/img/products/combo-sang.jpg',                  40,  5, 59000),
  (30, 'Combo Trưa: Cơm + Trà',       '/img/products/combo-trua.jpg',                  35,  5, 99000);

-- ============================================================
-- 4) Product details (30) - one row per product
-- ============================================================
INSERT INTO `SanPhamChiTiet` (`idchitiet`, `idsp`, `motasanpham`, `thuonghieu`) VALUES
  (1,  1,  'Cà phê phin truyền thống, sữa đặc, đá.', 'FoodWeb'),
  (2,  2,  'Cà phê phin đậm vị, hậu cacao nhẹ.',     'FoodWeb'),
  (3,  3,  'Cà phê sữa nhẹ, thơm béo, dễ uống.',     'FoodWeb'),
  (4,  4,  'Cold brew cùng hương cam tươi mát.',     'FoodWeb'),
  (5,  5,  'Trà đào, cam sả, hương thơm dịu.',       'FoodWeb'),
  (6,  6,  'Trà sen ngọt thanh, topping giòn.',      'FoodWeb'),
  (7,  7,  'Cà phê sữa nóng ấm, phù hợp buổi sáng.', 'FoodWeb'),
  (8,  8,  'Americano thanh, ít ngọt.',              'FoodWeb'),
  (9,  9,  'Latte sữa béo, cà phê nhẹ.',             'FoodWeb'),
  (10, 10, 'Cappuccino bọt sữa dày, thơm.',          'FoodWeb'),

  (11, 11, 'Bánh mì giòn, gà xé, sốt mayo.',         'FoodWeb'),
  (12, 12, 'Thịt nướng đậm vị, rau dưa giòn.',       'FoodWeb'),
  (13, 13, 'Mì Ý sốt bò bằm, phô mai.',              'FoodWeb'),
  (14, 14, 'Gà xối mỡ giòn rụm, cơm nóng.',          'FoodWeb'),
  (15, 15, 'Sườn nướng mật ong, cơm trắng.',         'FoodWeb'),
  (16, 16, 'Salad nhẹ nhàng, sốt dầu giấm.',         'FoodWeb'),
  (17, 17, 'Bún bò cay nhẹ, đầy topping.',           'FoodWeb'),
  (18, 18, 'Phở bò, nước dùng ngọt xương.',          'FoodWeb'),
  (19, 19, 'Cơm chiên, hải sản tươi.',               'FoodWeb'),
  (20, 20, 'Gà rán giòn, chấm sốt cay ngọt.',        'FoodWeb'),

  (21, 21, 'Croissant bơ thơm, lớp vỏ giòn.',        'FoodWeb'),
  (22, 22, 'Croissant chocolate ngọt dịu.',          'FoodWeb'),
  (23, 23, 'Muffin việt quất mềm ẩm.',               'FoodWeb'),
  (24, 24, 'Brownie socola đậm, hạt giòn.',          'FoodWeb'),
  (25, 25, 'Snack khoai tây giòn, mặn nhẹ.',         'FoodWeb'),

  (26, 26, 'Pudding caramel béo ngậy.',              'FoodWeb'),
  (27, 27, 'Tiramisu thơm cà phê, kem mịn.',         'FoodWeb'),
  (28, 28, 'Flan trứng mềm, ngọt thanh.',            'FoodWeb'),
  (29, 29, 'Combo tiết kiệm cho bữa sáng.',          'FoodWeb'),
  (30, 30, 'Combo no bụng cho bữa trưa.',            'FoodWeb');

-- ============================================================
-- 5) News (8)
-- ============================================================
INSERT INTO `TinTuc` (`idTintuc`, `name`, `hinhanh`, `day`, `hour`) VALUES
  (1, 'Khai trương tuần lễ ưu đãi',        '/img/news/opening.jpg',     '2026-04-01', '09:00'),
  (2, 'Ra mắt combo sáng mới',             '/img/news/combo-morning.jpg','2026-04-05', '10:30'),
  (3, 'Top 5 món bán chạy tháng này',      '/img/news/top5.jpg',        '2026-04-08', '14:15'),
  (4, 'Giảm 10% cho đơn từ 2 món',         '/img/news/sale10.jpg',      '2026-04-10', '08:00'),
  (5, 'Bí quyết chọn cà phê phin ngon',    '/img/news/phin.jpg',        '2026-04-12', '16:45'),
  (6, 'Trà đào cam sả: vì sao “hot” ?',    '/img/news/tea.jpg',         '2026-04-15', '11:10'),
  (7, 'Gợi ý bữa trưa nhanh gọn',          '/img/news/lunch.jpg',       '2026-04-18', '12:05'),
  (8, 'Món tráng miệng cho ngày mát',      '/img/news/dessert.jpg',     '2026-04-20', '19:30');

-- ============================================================
-- 6) Orders (6) + order details (12)
-- ============================================================
INSERT INTO `DonHang` (`iddonhang`, `idnguoidung`, `solongsanpham`, `tongtien`, `trangthai`, `diachinhan`, `tennguoinhan`, `sdtnguoinhan`) VALUES
  (1, 2, 2, 61000, 'Đã xác nhận',  '12 Nguyễn Trãi, Q.1', 'Khách 01', '0900000001'),
  (2, 3, 2, 74000, 'Chờ xác nhận', '45 Lê Lợi, Q.1',     'Khách 02', '0900000002'),
  (3, 4, 2, 110000,'Đang giao',    '88 CMT8, Q.3',       'Khách 03', '0900000003'),
  (4, 5, 2, 104000,'Đã giao',      '20 Hai Bà Trưng',    'Khách 04', '0900000004'),
  (5, 6, 2, 77000, 'Đã hủy',       '9 Điện Biên Phủ',    'Khách 05', '0900000005'),
  (6, 2, 2, 168000,'Đã giao',      '12 Nguyễn Trãi, Q.1','Khách 01', '0900000001');

INSERT INTO `DonHangChiTiet` (`iddonhangchitiet`, `iddonhang`, `hinhanh`, `tensanpham`, `price`, `Quantity`) VALUES
  (1,  1, '/img/products/phin-sua-da.jpg',        'Phin Sữa Đá',        29000, 1),
  (2,  1, '/img/products/croissant-bo.jpg',      'Bánh Croissant Bơ',  35000, 1),

  (3,  2, '/img/products/tra-dao-cam-sa.jpg',    'Trà Đào Cam Sả',     42000, 1),
  (4,  2, '/img/products/muffin-viet-quat.jpg',  'Bánh Muffin Việt Quất', 32000, 1),

  (5,  3, '/img/products/com-ga-xoi-mo.jpg',     'Cơm Gà Xối Mỡ',      75000, 1),
  (6,  3, '/img/products/tra-sen-vang.jpg',      'Trà Sen Vàng',       40000, 1),

  (7,  4, '/img/products/tiramisu.jpg',          'Tiramisu',           52000, 1),
  (8,  4, '/img/products/latte.jpg',             'Latte',              45000, 1),

  (9,  5, '/img/products/banh-flan.jpg',         'Bánh Flan',          28000, 1),
  (10, 5, '/img/products/bac-xiu.jpg',           'Bạc Xỉu',            32000, 1),

  (11, 6, '/img/products/combo-trua.jpg',        'Combo Trưa: Cơm + Trà', 99000, 1),
  (12, 6, '/img/products/pho-bo.jpg',            'Phở Bò',             75000, 1);

COMMIT;

SET FOREIGN_KEY_CHECKS = 1;

