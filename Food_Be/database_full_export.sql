-- ============================================================
-- Sweet House — Bản xuất đầy đủ CSDL (cấu trúc + dữ liệu)
-- Xuất ngày: 2026-06-13  |  Database: foodstore
-- 10 bảng: type, sanpham, sanphamchitiet, user, tintuc,
--          donhang, donhangchitiet, favorites, voucher, binhluan
--
-- CÁCH IMPORT (khôi phục) trên máy mới:
--   mysql -u root -p < database_full_export.sql
-- (File tự tạo database `foodstore` nếu chưa có)
--
-- Tài khoản admin mặc định: adminadmin@gmail.com / mật khẩu: 123
-- ============================================================

-- MySQL dump 10.13  Distrib 9.5.0, for Win64 (x86_64)
--
-- Host: localhost    Database: foodstore
-- ------------------------------------------------------
-- Server version	9.5.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `foodstore`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `foodstore` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `foodstore`;

--
-- Table structure for table `binhluan`
--

DROP TABLE IF EXISTS `binhluan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `binhluan` (
  `idbinhluan` int NOT NULL AUTO_INCREMENT,
  `idsp` int NOT NULL,
  `idnguoidung` int NOT NULL,
  `tennguoidung` varchar(100) DEFAULT NULL,
  `noidung` text NOT NULL,
  `sao` tinyint NOT NULL DEFAULT '5',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idbinhluan`),
  KEY `idx_binhluan_sp` (`idsp`),
  KEY `fk_bl_user` (`idnguoidung`),
  CONSTRAINT `fk_bl_sp` FOREIGN KEY (`idsp`) REFERENCES `sanpham` (`idsp`) ON DELETE CASCADE,
  CONSTRAINT `fk_bl_user` FOREIGN KEY (`idnguoidung`) REFERENCES `user` (`idnguoidung`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `binhluan`
--

LOCK TABLES `binhluan` WRITE;
/*!40000 ALTER TABLE `binhluan` DISABLE KEYS */;
INSERT INTO `binhluan` VALUES (1,1,2,'Khách 01','Trà sen thơm dịu, củ năng giòn ngọt, sẽ mua lại!',5,'2026-06-13 12:43:59'),(2,1,3,'Khách 02','Vị ngọt vừa phải, rất hợp buổi chiều.',4,'2026-06-13 12:43:59'),(3,6,2,'Khách 01','Trân châu đường đen dẻo ngon, béo vừa đủ.',5,'2026-06-13 12:43:59');
/*!40000 ALTER TABLE `binhluan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donhang`
--

DROP TABLE IF EXISTS `donhang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donhang` (
  `iddonhang` int NOT NULL AUTO_INCREMENT,
  `idnguoidung` int NOT NULL,
  `solongsanpham` int NOT NULL DEFAULT '0',
  `tongtien` decimal(15,0) NOT NULL DEFAULT '0',
  `trangthai` varchar(50) NOT NULL DEFAULT 'Chờ xác nhận',
  `diachinhan` varchar(255) DEFAULT NULL,
  `tennguoinhan` varchar(100) DEFAULT NULL,
  `sdtnguoinhan` varchar(15) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`iddonhang`),
  KEY `fk_donhang_user` (`idnguoidung`),
  CONSTRAINT `fk_donhang_user` FOREIGN KEY (`idnguoidung`) REFERENCES `user` (`idnguoidung`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donhang`
--

LOCK TABLES `donhang` WRITE;
/*!40000 ALTER TABLE `donhang` DISABLE KEYS */;
INSERT INTO `donhang` VALUES (1,2,2,61000,'Đã xác nhận','12 Nguyễn Trãi, Q.1','Khách 01','0900000001','2026-04-23 03:57:08','2026-04-23 03:57:08'),(2,3,2,74000,'Chờ xác nhận','45 Lê Lợi, Q.1','Khách 02','0900000002','2026-04-23 03:57:08','2026-04-23 03:57:08'),(3,4,2,110000,'Đang giao','88 CMT8, Q.3','Khách 03','0900000003','2026-04-23 03:57:08','2026-04-23 03:57:08'),(4,5,2,104000,'Đã giao','20 Hai Bà Trưng','Khách 04','0900000004','2026-04-23 03:57:08','2026-04-23 03:57:08'),(5,6,2,77000,'Đã hủy','9 Điện Biên Phủ','Khách 05','0900000005','2026-04-23 03:57:08','2026-04-23 03:57:08'),(6,2,2,168000,'Đã giao','12 Nguyễn Trãi, Q.1','Khách 01','0900000001','2026-04-23 03:57:08','2026-04-23 03:57:08'),(7,2,2,118000,'Chờ xác nhận','123 Test','Khách 01','0900000000','2026-06-13 12:57:04','2026-06-13 12:57:04');
/*!40000 ALTER TABLE `donhang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donhangchitiet`
--

DROP TABLE IF EXISTS `donhangchitiet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donhangchitiet` (
  `iddonhangchitiet` int NOT NULL AUTO_INCREMENT,
  `iddonhang` int NOT NULL,
  `hinhanh` varchar(255) DEFAULT NULL,
  `tensanpham` varchar(200) NOT NULL,
  `price` decimal(12,0) NOT NULL DEFAULT '0',
  `Quantity` int NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`iddonhangchitiet`),
  KEY `fk_chitietdh_donhang` (`iddonhang`),
  CONSTRAINT `fk_chitietdh_donhang` FOREIGN KEY (`iddonhang`) REFERENCES `donhang` (`iddonhang`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donhangchitiet`
--

LOCK TABLES `donhangchitiet` WRITE;
/*!40000 ALTER TABLE `donhangchitiet` DISABLE KEYS */;
INSERT INTO `donhangchitiet` VALUES (1,1,'/img/products/phin-sua-da.jpg','Phin Sữa Đá',29000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(2,1,'/img/products/croissant-bo.jpg','Bánh Croissant Bơ',35000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(3,2,'/img/products/tra-dao-cam-sa.jpg','Trà Đào Cam Sả',42000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(4,2,'/img/products/muffin-viet-quat.jpg','Bánh Muffin Việt Quất',32000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(5,3,'/img/products/com-ga-xoi-mo.jpg','Cơm Gà Xối Mỡ',75000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(6,3,'/img/products/tra-sen-vang.jpg','Trà Sen Vàng',40000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(7,4,'/img/products/tiramisu.jpg','Tiramisu',52000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(8,4,'/img/products/latte.jpg','Latte',45000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(9,5,'/img/products/banh-flan.jpg','Bánh Flan',28000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(10,5,'/img/products/bac-xiu.jpg','Bạc Xỉu',32000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(11,6,'/img/products/combo-trua.jpg','Combo Trưa: Cơm + Trà',99000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(12,6,'/img/products/pho-bo.jpg','Phở Bò',75000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(13,7,'x','Trà Sen Vàng (Size M, Trân châu)',59000,2,'2026-06-13 12:57:04','2026-06-13 12:57:04');
/*!40000 ALTER TABLE `donhangchitiet` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `idfav` int NOT NULL AUTO_INCREMENT,
  `idnguoidung` int NOT NULL,
  `idsp` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idfav`),
  UNIQUE KEY `uq_user_product` (`idnguoidung`,`idsp`),
  KEY `fk_fav_sp` (`idsp`),
  CONSTRAINT `fk_fav_sp` FOREIGN KEY (`idsp`) REFERENCES `sanpham` (`idsp`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`idnguoidung`) REFERENCES `user` (`idnguoidung`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sanpham`
--

DROP TABLE IF EXISTS `sanpham`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sanpham` (
  `idsp` int NOT NULL AUTO_INCREMENT,
  `tensp` varchar(200) NOT NULL,
  `hinhanh` varchar(255) DEFAULT NULL,
  `soluong` int NOT NULL DEFAULT '0',
  `idType` int DEFAULT NULL,
  `giaban` decimal(12,0) NOT NULL DEFAULT '0',
  PRIMARY KEY (`idsp`),
  KEY `fk_sanpham_type` (`idType`),
  CONSTRAINT `fk_sanpham_type` FOREIGN KEY (`idType`) REFERENCES `type` (`idType`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sanpham`
--

LOCK TABLES `sanpham` WRITE;
/*!40000 ALTER TABLE `sanpham` DISABLE KEYS */;
INSERT INTO `sanpham` VALUES (1,'Trà Sen Vàng Củ Năng','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TSV_CU_NANG.jpg',100,1,45000),(2,'Trà Xanh Đậu Đỏ','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_XANH_DAU_DO.jpg',100,1,45000),(3,'Trà Thạch Vải','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THACH_VAI_1.jpg',100,1,45000),(4,'Trà Thạch Đào','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THACH_DAO_1.jpg',100,1,45000),(5,'Trà Thanh Đào','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THANH_DAO.jpg',100,1,45000),(6,'Trà Sữa Trân Châu Đường Đen','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_BAC_SIU_1.jpg',100,1,49000),(7,'Trà Sữa Matcha','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_TRA_XANH.jpg',100,1,49000),(8,'Trà Sữa Khoai Môn','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TSV_CU_NANG.jpg',100,1,49000),(9,'Freeze Sô-cô-la','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_CHOCOLATE.jpg',100,3,69000),(10,'Freeze Cookie & Cream','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_COOKIES.jpg',100,3,69000),(11,'Freeze Trà Xanh','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_TRA_XANH.jpg',100,3,55000),(12,'Classic Phin Freeze','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CLASSIC_PHIN_FREEZE.jpg',100,3,55000),(13,'Tắc Đá Xay','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TAC_DA_XAY.jpg',100,3,45000),(14,'Caramel Macchiato','https://www.highlandscoffee.com.vn/vnt_upload/product/04_2023/New_product/thumbs/270_crop_HLC_New_logo_5.1_Products__CARAMEL_MACCHIATTO.jpg',100,3,59000),(15,'Bạc Xỉu Caramel','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_BAC_SIU_1.jpg',100,3,49000),(16,'Latte Hạt Dẻ','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_LATTE_DA.jpg',100,3,59000),(17,'Cappuccino Caramel','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CAPPU_DA_1.jpg',100,3,59000),(18,'Americano Vani','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_AMERICANO_DA.jpg',100,3,49000),(19,'Bánh Croissant Bơ','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CROISAINT.jpg',80,2,29000),(20,'Bánh Croissant Sô-cô-la','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CROISAINT.jpg',80,2,35000),(21,'Bánh Muffin Việt Quất','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CROISAINT.jpg',80,2,32000),(22,'Bánh Brownie Sô-cô-la','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_CHOCOLATE.jpg',80,2,35000),(23,'Bánh Phô Mai Nướng','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CROISAINT.jpg',80,2,39000),(24,'Cookie Bơ Hạnh Nhân','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_COOKIES.jpg',80,2,25000),(25,'Pudding Caramel','https://www.highlandscoffee.com.vn/vnt_upload/product/04_2023/New_product/thumbs/270_crop_HLC_New_logo_5.1_Products__CARAMEL_MACCHIATTO.jpg',60,4,30000),(26,'Tiramisu','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_CAPPU_DA_1.jpg',60,4,52000),(27,'Bánh Flan Cà Phê','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_BAC_SIU_1.jpg',60,4,28000),(28,'Chè Khúc Bạch','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TRA_THACH_VAI_1.jpg',60,4,35000),(29,'Combo Ngọt Ngào: Freeze + Croissant','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_FREEZE_COOKIES.jpg',50,5,89000),(30,'Combo Trà Chiều: Trà + Bánh','https://www.highlandscoffee.com.vn/vnt_upload/product/01_2026/thumbs/270_crop_TSV_CU_NANG.jpg',50,5,79000);
/*!40000 ALTER TABLE `sanpham` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sanphamchitiet`
--

DROP TABLE IF EXISTS `sanphamchitiet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sanphamchitiet` (
  `idchitiet` int NOT NULL AUTO_INCREMENT,
  `idsp` int NOT NULL,
  `motasanpham` text,
  `thuonghieu` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`idchitiet`),
  KEY `fk_chitiet_sanpham` (`idsp`),
  CONSTRAINT `fk_chitiet_sanpham` FOREIGN KEY (`idsp`) REFERENCES `sanpham` (`idsp`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sanphamchitiet`
--

LOCK TABLES `sanphamchitiet` WRITE;
/*!40000 ALTER TABLE `sanphamchitiet` DISABLE KEYS */;
INSERT INTO `sanphamchitiet` VALUES (61,1,'Trà sen thanh mát kết hợp củ năng giòn ngọt, vị ngọt dịu tự nhiên từ sen tươi.','Sweet House'),(62,2,'Trà xanh thơm nhẹ hòa quyện đậu đỏ bùi ngọt, món ngọt giải nhiệt được yêu thích.','Sweet House'),(63,3,'Trà đen ướp hương vải, kèm thạch vải dai ngọt mọng nước.','Sweet House'),(64,4,'Trà đào thơm lừng cùng thạch đào giòn ngọt, vị ngọt thanh dễ uống.','Sweet House'),(65,5,'Trà thanh đào chua ngọt hài hòa, tươi mát cho ngày dài năng lượng.','Sweet House'),(66,6,'Trà sữa béo thơm cùng trân châu đường đen dẻo dai, ngọt đậm đà.','Sweet House'),(67,7,'Trà sữa matcha Nhật Bản đắng nhẹ quyện sữa ngọt béo mịn màng.','Sweet House'),(68,8,'Trà sữa khoai môn tím mộng mơ, bùi bùi ngọt ngào khó cưỡng.','Sweet House'),(69,9,'Đá xay sô-cô-la đậm vị ca cao, phủ kem tươi ngọt béo mát lạnh.','Sweet House'),(70,10,'Đá xay cookie giòn tan hòa kem tươi, ngọt ngào từng ngụm.','Sweet House'),(71,11,'Đá xay trà xanh mát lạnh, đắng dịu quyện kem ngọt mềm mịn.','Sweet House'),(72,12,'Đá xay cà phê phin truyền thống, vị ngọt caramel quyến rũ.','Sweet House'),(73,13,'Tắc đá xay chua ngọt sảng khoái, giải nhiệt tức thì.','Sweet House'),(74,14,'Espresso quyện sốt caramel ngọt thơm, lớp bọt sữa mềm mịn.','Sweet House'),(75,15,'Bạc xỉu béo ngậy thêm sốt caramel ngọt lịm, dành cho hội hảo ngọt.','Sweet House'),(76,16,'Latte thơm hương hạt dẻ rang, ngọt nhẹ ấm áp.','Sweet House'),(77,17,'Cappuccino bọt sữa dày mịn, rưới caramel ngọt thơm.','Sweet House'),(78,18,'Americano pha si-rô vani ngọt dịu, đậm đà tỉnh táo.','Sweet House'),(79,19,'Croissant bơ Pháp nướng vàng giòn, thơm lừng từng lớp bánh.','Sweet House'),(80,20,'Croissant nhân sô-cô-la tan chảy, ngọt đắng cân bằng.','Sweet House'),(81,21,'Muffin mềm ẩm điểm việt quất mọng nước chua ngọt.','Sweet House'),(82,22,'Brownie sô-cô-la đậm đặc, mềm ẩm bên trong, giòn nhẹ bên ngoài.','Sweet House'),(83,23,'Bánh phô mai nướng vàng ươm, béo mặn ngọt hòa quyện.','Sweet House'),(84,24,'Cookie bơ giòn rụm rắc hạnh nhân lát rang thơm.','Sweet House'),(85,25,'Pudding caramel mềm mượt, lớp caramel đắng nhẹ ngọt sâu.','Sweet House'),(86,26,'Tiramisu chuẩn Ý: mascarpone béo mịn, cà phê thơm nồng, ca cao đắng nhẹ.','Sweet House'),(87,27,'Bánh flan trứng sữa mịn màng phủ sốt cà phê thơm đắng dịu.','Sweet House'),(88,28,'Chè khúc bạch hạnh nhân thanh mát, kèm vải ngọt và thạch giòn.','Sweet House'),(89,29,'Một ly Freeze tùy chọn + croissant bơ — cặp đôi ngọt ngào tiết kiệm.','Sweet House'),(90,30,'Trà thơm + bánh ngọt tùy chọn cho buổi trà chiều trọn vẹn.','Sweet House');
/*!40000 ALTER TABLE `sanphamchitiet` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tintuc`
--

DROP TABLE IF EXISTS `tintuc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tintuc` (
  `idTintuc` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `hinhanh` varchar(255) DEFAULT NULL,
  `day` varchar(20) DEFAULT NULL,
  `hour` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idTintuc`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tintuc`
--

LOCK TABLES `tintuc` WRITE;
/*!40000 ALTER TABLE `tintuc` DISABLE KEYS */;
INSERT INTO `tintuc` VALUES (1,'Khai trương tuần lễ ưu đãi','/img/news/opening.jpg','2026-04-01','09:00','2026-04-23 03:57:08'),(2,'Ra mắt combo sáng mới','/img/news/combo-morning.jpg','2026-04-05','10:30','2026-04-23 03:57:08'),(3,'Top 5 món bán chạy tháng này','/img/news/top5.jpg','2026-04-08','14:15','2026-04-23 03:57:08'),(4,'Giảm 10% cho đơn từ 2 món','/img/news/sale10.jpg','2026-04-10','08:00','2026-04-23 03:57:08'),(5,'Bí quyết chọn cà phê phin ngon','/img/news/phin.jpg','2026-04-12','16:45','2026-04-23 03:57:08'),(6,'Trà đào cam sả: vì sao “hot” ?','/img/news/tea.jpg','2026-04-15','11:10','2026-04-23 03:57:08'),(7,'Gợi ý bữa trưa nhanh gọn','/img/news/lunch.jpg','2026-04-18','12:05','2026-04-23 03:57:08'),(8,'Món tráng miệng cho ngày mát','/img/news/dessert.jpg','2026-04-20','19:30','2026-04-23 03:57:08');
/*!40000 ALTER TABLE `tintuc` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `type`
--

DROP TABLE IF EXISTS `type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `type` (
  `idType` int NOT NULL AUTO_INCREMENT,
  `type_name` varchar(100) NOT NULL,
  PRIMARY KEY (`idType`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `type`
--

LOCK TABLES `type` WRITE;
/*!40000 ALTER TABLE `type` DISABLE KEYS */;
INSERT INTO `type` VALUES (1,'Trà & Trà sữa'),(2,'Bánh ngọt'),(3,'Đá xay & Cà phê ngọt'),(4,'Tráng miệng'),(5,'Combo ngọt');
/*!40000 ALTER TABLE `type` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `idnguoidung` int NOT NULL AUTO_INCREMENT,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `ten` varchar(100) NOT NULL,
  `tuoi` int DEFAULT NULL,
  `gioitinh` varchar(10) DEFAULT NULL,
  `ngaysinh` date DEFAULT NULL,
  `sdt` varchar(15) DEFAULT NULL,
  `role` enum('Admin','Customer') NOT NULL DEFAULT 'Customer',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idnguoidung`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'adminadmin@gmail.com','$2a$10$qlPD11oRr0301V2nL4LvUO5PIztygw.KHnCgF.RSrqVgT3HpS2Yn2','Admin',NULL,NULL,NULL,NULL,'Admin','2026-04-23 03:57:08'),(2,'customer1@gmail.com','$2a$10$qlPD11oRr0301V2nL4LvUO5PIztygw.KHnCgF.RSrqVgT3HpS2Yn2','Khách 01',22,'Nữ','2004-03-11','0900000001','Customer','2026-04-23 03:57:08'),(3,'customer2@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 02',24,'Nam','2002-07-19','0900000002','Customer','2026-04-23 03:57:08'),(4,'customer3@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 03',27,'Nữ','1999-12-02','0900000003','Customer','2026-04-23 03:57:08'),(5,'customer4@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 04',30,'Nam','1996-09-25','0900000004','Customer','2026-04-23 03:57:08'),(6,'customer5@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 05',21,'Nữ','2005-01-08','0900000005','Customer','2026-04-23 03:57:08'),(7,'autotest1781355370226@example.com','$2a$10$AaDL6xM9ZJJcFGZRnT3RX.k1coqZJkQufzDt7HdmmX1xv/kxEyyuW','Auto Test',NULL,NULL,NULL,NULL,'Customer','2026-06-13 12:56:10'),(8,'autotest1781355384285@example.com','$2a$10$tRyrFU28tn7Y27GJnNKukermnjYnH7MPdJvT.91YuQje84Dzdwyui','Auto Test',NULL,NULL,NULL,NULL,'Customer','2026-06-13 12:56:24');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `voucher`
--

DROP TABLE IF EXISTS `voucher`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `voucher` (
  `idvoucher` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `mota` varchar(255) DEFAULT NULL,
  `phantram` int NOT NULL DEFAULT '0',
  `giamtoida` decimal(12,0) NOT NULL DEFAULT '0',
  `dontoithieu` decimal(12,0) NOT NULL DEFAULT '0',
  `hethan` date DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idvoucher`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `voucher`
--

LOCK TABLES `voucher` WRITE;
/*!40000 ALTER TABLE `voucher` DISABLE KEYS */;
INSERT INTO `voucher` VALUES (1,'SWEET10','Giảm 10% cho mọi đơn hàng',10,30000,0,'2027-12-31',1),(2,'NGOT20','Giảm 20% đơn từ 150.000đ',20,60000,150000,'2027-12-31',1),(3,'TRACHIEU','Giảm 15% đơn từ 100.000đ',15,40000,100000,'2027-12-31',1);
/*!40000 ALTER TABLE `voucher` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'foodstore'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-13 20:15:27
