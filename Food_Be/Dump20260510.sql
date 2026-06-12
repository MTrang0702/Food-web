CREATE DATABASE  IF NOT EXISTS `foodstore` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `foodstore`;
-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: foodstore
-- ------------------------------------------------------
-- Server version	9.5.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '71db0570-df22-11f0-a700-7c5758cb4ac8:1-857';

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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donhang`
--

LOCK TABLES `donhang` WRITE;
/*!40000 ALTER TABLE `donhang` DISABLE KEYS */;
INSERT INTO `donhang` VALUES (1,2,2,61000,'Đã xác nhận','12 Nguyễn Trãi, Q.1','Khách 01','0900000001','2026-04-23 03:57:08','2026-04-23 03:57:08'),(2,3,2,74000,'Chờ xác nhận','45 Lê Lợi, Q.1','Khách 02','0900000002','2026-04-23 03:57:08','2026-04-23 03:57:08'),(3,4,2,110000,'Đang giao','88 CMT8, Q.3','Khách 03','0900000003','2026-04-23 03:57:08','2026-04-23 03:57:08'),(4,5,2,104000,'Đã giao','20 Hai Bà Trưng','Khách 04','0900000004','2026-04-23 03:57:08','2026-04-23 03:57:08'),(5,6,2,77000,'Đã hủy','9 Điện Biên Phủ','Khách 05','0900000005','2026-04-23 03:57:08','2026-04-23 03:57:08'),(6,2,2,168000,'Đã giao','12 Nguyễn Trãi, Q.1','Khách 01','0900000001','2026-04-23 03:57:08','2026-04-23 03:57:08');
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
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donhangchitiet`
--

LOCK TABLES `donhangchitiet` WRITE;
/*!40000 ALTER TABLE `donhangchitiet` DISABLE KEYS */;
INSERT INTO `donhangchitiet` VALUES (1,1,'/img/products/phin-sua-da.jpg','Phin Sữa Đá',29000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(2,1,'/img/products/croissant-bo.jpg','Bánh Croissant Bơ',35000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(3,2,'/img/products/tra-dao-cam-sa.jpg','Trà Đào Cam Sả',42000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(4,2,'/img/products/muffin-viet-quat.jpg','Bánh Muffin Việt Quất',32000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(5,3,'/img/products/com-ga-xoi-mo.jpg','Cơm Gà Xối Mỡ',75000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(6,3,'/img/products/tra-sen-vang.jpg','Trà Sen Vàng',40000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(7,4,'/img/products/tiramisu.jpg','Tiramisu',52000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(8,4,'/img/products/latte.jpg','Latte',45000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(9,5,'/img/products/banh-flan.jpg','Bánh Flan',28000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(10,5,'/img/products/bac-xiu.jpg','Bạc Xỉu',32000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(11,6,'/img/products/combo-trua.jpg','Combo Trưa: Cơm + Trà',99000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08'),(12,6,'/img/products/pho-bo.jpg','Phở Bò',75000,1,'2026-04-23 03:57:08','2026-04-23 03:57:08');
/*!40000 ALTER TABLE `donhangchitiet` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sanpham`
--

LOCK TABLES `sanpham` WRITE;
/*!40000 ALTER TABLE `sanpham` DISABLE KEYS */;
INSERT INTO `sanpham` VALUES (1,'Phin Sữa Đá','/img/products/phin-sua-da.jpg',120,1,29000),(2,'Phin Đen Đá','/img/products/phin-den-da.jpg',140,1,25000),(3,'Bạc Xỉu','/img/products/bac-xiu.jpg',90,1,32000),(4,'Cold Brew Cam','/img/products/cold-brew-cam.jpg',70,1,45000),(5,'Trà Đào Cam Sả','/img/products/tra-dao-cam-sa.jpg',85,1,42000),(6,'Trà Sen Vàng','/img/products/tra-sen-vang.jpg',80,1,40000),(7,'Cà phê sữa nóng','/img/products/ca-phe-sua-nong.jpg',60,1,29000),(8,'Americano','/img/products/americano.jpg',75,1,39000),(9,'Latte','/img/products/latte.jpg',65,1,45000),(10,'Cappuccino','/img/products/cappuccino.jpg',55,1,45000),(11,'Bánh Mì Gà Xé','/img/products/banh-mi-ga-xe.jpg',50,3,39000),(12,'Bánh Mì Thịt Nướng','/img/products/banh-mi-thit-nuong.jpg',45,3,42000),(13,'Mì Ý Sốt Bò Bằm','/img/products/mi-y-bo-bam.jpg',40,3,69000),(14,'Cơm Gà Xối Mỡ','/img/products/com-ga-xoi-mo.jpg',35,3,75000),(15,'Cơm Sườn Nướng','/img/products/com-suon-nuong.jpg',38,3,79000),(16,'Salad Ức Gà','/img/products/salad-uc-ga.jpg',30,3,65000),(17,'Bún Bò Huế','/img/products/bun-bo-hue.jpg',28,3,72000),(18,'Phở Bò','/img/products/pho-bo.jpg',25,3,75000),(19,'Cơm Chiên Hải Sản','/img/products/com-chien-hai-san.jpg',22,3,85000),(20,'Gà Rán (2 miếng)','/img/products/ga-ran-2-mieng.jpg',60,3,59000),(21,'Bánh Croissant Bơ','/img/products/croissant-bo.jpg',80,2,35000),(22,'Bánh Sừng Trâu Chocolate','/img/products/croissant-choco.jpg',70,2,39000),(23,'Bánh Muffin Việt Quất','/img/products/muffin-viet-quat.jpg',65,2,32000),(24,'Bánh Brownie','/img/products/brownie.jpg',55,2,35000),(25,'Snack Khoai Tây','/img/products/snack-khoai-tay.jpg',120,2,25000),(26,'Pudding Caramel','/img/products/pudding-caramel.jpg',90,4,30000),(27,'Tiramisu','/img/products/tiramisu.jpg',45,4,52000),(28,'Bánh Flan','/img/products/banh-flan.jpg',75,4,28000),(29,'Combo Sáng: Phin + Bánh','/img/products/combo-sang.jpg',40,5,59000),(30,'Combo Trưa: Cơm + Trà','/img/products/combo-trua.jpg',35,5,99000);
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
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sanphamchitiet`
--

LOCK TABLES `sanphamchitiet` WRITE;
/*!40000 ALTER TABLE `sanphamchitiet` DISABLE KEYS */;
INSERT INTO `sanphamchitiet` VALUES (1,1,'Cà phê phin truyền thống, sữa đặc, đá.','FoodWeb'),(2,2,'Cà phê phin đậm vị, hậu cacao nhẹ.','FoodWeb'),(3,3,'Cà phê sữa nhẹ, thơm béo, dễ uống.','FoodWeb'),(4,4,'Cold brew cùng hương cam tươi mát.','FoodWeb'),(5,5,'Trà đào, cam sả, hương thơm dịu.','FoodWeb'),(6,6,'Trà sen ngọt thanh, topping giòn.','FoodWeb'),(7,7,'Cà phê sữa nóng ấm, phù hợp buổi sáng.','FoodWeb'),(8,8,'Americano thanh, ít ngọt.','FoodWeb'),(9,9,'Latte sữa béo, cà phê nhẹ.','FoodWeb'),(10,10,'Cappuccino bọt sữa dày, thơm.','FoodWeb'),(11,11,'Bánh mì giòn, gà xé, sốt mayo.','FoodWeb'),(12,12,'Thịt nướng đậm vị, rau dưa giòn.','FoodWeb'),(13,13,'Mì Ý sốt bò bằm, phô mai.','FoodWeb'),(14,14,'Gà xối mỡ giòn rụm, cơm nóng.','FoodWeb'),(15,15,'Sườn nướng mật ong, cơm trắng.','FoodWeb'),(16,16,'Salad nhẹ nhàng, sốt dầu giấm.','FoodWeb'),(17,17,'Bún bò cay nhẹ, đầy topping.','FoodWeb'),(18,18,'Phở bò, nước dùng ngọt xương.','FoodWeb'),(19,19,'Cơm chiên, hải sản tươi.','FoodWeb'),(20,20,'Gà rán giòn, chấm sốt cay ngọt.','FoodWeb'),(21,21,'Croissant bơ thơm, lớp vỏ giòn.','FoodWeb'),(22,22,'Croissant chocolate ngọt dịu.','FoodWeb'),(23,23,'Muffin việt quất mềm ẩm.','FoodWeb'),(24,24,'Brownie socola đậm, hạt giòn.','FoodWeb'),(25,25,'Snack khoai tây giòn, mặn nhẹ.','FoodWeb'),(26,26,'Pudding caramel béo ngậy.','FoodWeb'),(27,27,'Tiramisu thơm cà phê, kem mịn.','FoodWeb'),(28,28,'Flan trứng mềm, ngọt thanh.','FoodWeb'),(29,29,'Combo tiết kiệm cho bữa sáng.','FoodWeb'),(30,30,'Combo no bụng cho bữa trưa.','FoodWeb');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `type`
--

LOCK TABLES `type` WRITE;
/*!40000 ALTER TABLE `type` DISABLE KEYS */;
INSERT INTO `type` VALUES (1,'Đồ uống'),(2,'Bánh & Snack'),(3,'Món chính'),(4,'Tráng miệng'),(5,'Combo'),(6,'Đồ chay');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'adminadmin@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Admin',NULL,NULL,NULL,NULL,'Admin','2026-04-23 03:57:08'),(2,'customer1@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 01',22,'Nữ','2004-03-11','0900000001','Customer','2026-04-23 03:57:08'),(3,'customer2@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 02',24,'Nam','2002-07-19','0900000002','Customer','2026-04-23 03:57:08'),(4,'customer3@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 03',27,'Nữ','1999-12-02','0900000003','Customer','2026-04-23 03:57:08'),(5,'customer4@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 04',30,'Nam','1996-09-25','0900000004','Customer','2026-04-23 03:57:08'),(6,'customer5@gmail.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Khách 05',21,'Nữ','2005-01-08','0900000005','Customer','2026-04-23 03:57:08');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'foodstore'
--

--
-- Dumping routines for database 'foodstore'
--
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-10 15:44:53
