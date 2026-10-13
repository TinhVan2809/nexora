-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: gateway01.ap-southeast-1.prod.aws.tidbcloud.com    Database: nexora
-- ------------------------------------------------------
-- Server version	8.0.11-TiDB-v8.5.3-serverless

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

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brands` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `logo_url` varchar(500) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `description` varchar(500) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_brands_name` (`name`),
  UNIQUE KEY `uq_brands_slug` (`slug`),
  KEY `idx_brands_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brands`
--

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (1,'Apple','apple',NULL,'Apple smartphones, tablets, and laptops',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,'Samsung','samsung',NULL,'Samsung smartphones and tablets',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,'ASUS','asus',NULL,'ASUS laptops and electronics',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(4,'Dell','dell',NULL,'Dell laptops and computers',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(5,'Lenovo','lenovo',NULL,'Lenovo laptops and computers',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(6,'Xiaomi','xiaomi',NULL,'Xiaomi smartphones and electronics',1,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `cart_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_cart_items_cart_variant` (`cart_id`,`variant_id`),
  KEY `idx_cart_items_variant` (`variant_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (1,1,1,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,1,4,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,2,9,1,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_carts_user` (`user_id`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,2,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,3,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `parent_id` bigint unsigned DEFAULT NULL,
  `description` varchar(500) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `idx_categories_parent_active` (`parent_id`,`is_active`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Phones','phones',NULL,'Smartphones and mobile phones',1,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,'Tablets','tablets',NULL,'iPad and Android tablets',1,2,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,'Laptops','laptops',NULL,'Laptops for work, study, and gaming',1,3,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(4,'Accessories','accessories',NULL,'Chargers, cases, keyboards, and other accessories',1,4,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(5,'Gaming Laptops','gaming-laptops',3,'High-performance gaming laptops',1,1,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupon_usages`
--

DROP TABLE IF EXISTS `coupon_usages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupon_usages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `coupon_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `order_id` bigint unsigned NOT NULL,
  `discount_amount` decimal(12,2) NOT NULL,
  `used_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_coupon_usage_order` (`order_id`),
  KEY `idx_coupon_usages_coupon_user` (`coupon_id`,`user_id`),
  KEY `idx_coupon_usages_user` (`user_id`,`used_at`),
  CONSTRAINT `fk_coupon_usages_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_coupon_usages_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_coupon_usages_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupon_usages`
--

LOCK TABLES `coupon_usages` WRITE;
/*!40000 ALTER TABLE `coupon_usages` DISABLE KEYS */;
/*!40000 ALTER TABLE `coupon_usages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `discount_type` enum('percentage','fixed') COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `discount_value` decimal(12,2) NOT NULL,
  `min_order_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `max_discount_amount` decimal(12,2) DEFAULT NULL,
  `usage_limit` int unsigned DEFAULT NULL,
  `starts_at` datetime NOT NULL,
  `expires_at` datetime NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_coupons_code` (`code`),
  KEY `idx_coupons_active_period` (`is_active`,`starts_at`,`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES (1,'WELCOME5','percentage',5.00,1000000.00,1000000.00,1000,'2026-01-01 00:00:00','2027-12-31 23:59:59',1,'2026-10-12 12:58:05','2026-10-12 12:58:05'),(2,'SAVE200K','fixed',200000.00,2000000.00,NULL,500,'2026-01-01 00:00:00','2027-12-31 23:59:59',1,'2026-10-12 12:58:05','2026-10-12 12:58:05');
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned NOT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `variant_snapshot` json DEFAULT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `quantity` int unsigned NOT NULL,
  `line_total` decimal(12,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_order_items_order` (`order_id`),
  KEY `idx_order_items_variant` (`variant_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,'iPhone 17','IPH17-BLK-256','{\"color\": \"Black\", \"storage_gb\": 256}',24990000.00,1,24990000.00,'2026-10-12 12:58:05');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_code` varchar(30) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `status` enum('pending','confirmed','processing','shipped','delivered','cancelled') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `shipping_fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `recipient_name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `recipient_phone` varchar(20) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `shipping_address` json NOT NULL,
  `note` varchar(500) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_orders_order_code` (`order_code`),
  KEY `idx_orders_user_created` (`user_id`,`created_at`),
  KEY `idx_orders_status_created` (`status`,`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'ORD-DEMO-0001',2,'delivered',24990000.00,0.00,30000.00,25020000.00,'Nguyen Minh Anh','0900000002','{\"address_line\": \"12 Nguyen Trai\", \"district\": \"Ninh Kieu\", \"province\": \"Can Tho\", \"ward\": \"An Hoa\"}','Demo historical order','2026-09-15 09:30:00','2026-10-12 12:58:05');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `method` enum('cod','bank_transfer','momo','vnpay','card') COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` enum('pending','paid','failed','refunded') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `transaction_ref` varchar(255) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_payments_order` (`order_id`),
  KEY `idx_payments_status_created` (`status`,`created_at`),
  UNIQUE KEY `uq_payments_transaction_ref` (`transaction_ref`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'cod',25020000.00,'paid','DEMO-COD-ORD-DEMO-0001','2026-09-18 15:00:00','2026-10-12 12:58:05','2026-10-12 12:58:05');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `alt_text` varchar(255) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_product_images_product_order` (`product_id`,`sort_order`),
  KEY `idx_product_images_variant` (`variant_id`),
  KEY `idx_product_images_primary` (`product_id`,`is_primary`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_product_images_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (1,1,1,'/uploads/products/iphone-17-black.webp','iPhone 17 Black front view',1,1,'2026-10-12 12:58:04'),(2,1,2,'/uploads/products/iphone-17-white.webp','iPhone 17 White front view',2,0,'2026-10-12 12:58:04'),(3,2,4,'/uploads/products/ipad-air-11.webp','iPad Air product image',1,1,'2026-10-12 12:58:04'),(4,3,6,'/uploads/products/macbook-air-13.webp','MacBook Air product image',1,1,'2026-10-12 12:58:04'),(5,4,8,'/uploads/products/asus-tuf-gaming-a15.webp','ASUS TUF Gaming laptop product image',1,1,'2026-10-12 12:58:04'),(6,5,9,'/uploads/products/dell-inspiron-14.webp','Dell Inspiron laptop product image',1,1,'2026-10-12 12:58:04'),(7,6,10,'/uploads/products/samsung-galaxy-s-series.webp','Samsung Galaxy smartphone product image',1,1,'2026-10-12 12:58:04'),(8,7,11,'/uploads/products/xiaomi-redmi-note-series.webp','Xiaomi Redmi smartphone product image',1,1,'2026-10-12 12:58:04');
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_variants` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `sku` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `color` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ram_gb` smallint unsigned DEFAULT NULL,
  `storage_gb` int unsigned DEFAULT NULL,
  `screen_size_in` decimal(4,1) unsigned DEFAULT NULL,
  `cpu` varchar(120) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `gpu` varchar(120) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `compare_at_price` decimal(12,2) DEFAULT NULL,
  `stock_quantity` int unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_product_variants_sku` (`sku`),
  UNIQUE KEY `uq_product_variant_configuration` (`product_id`,`color`,`ram_gb`,`storage_gb`),
  KEY `idx_variants_product_active` (`product_id`,`is_active`),
  KEY `idx_variants_price_active` (`is_active`,`price`),
  KEY `idx_variants_stock` (`stock_quantity`),
  CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES (1,1,'IPH17-BLK-256','Black',NULL,256,6.3,NULL,NULL,24990000.00,26990000.00,12,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,1,'IPH17-WHT-256','White',NULL,256,6.3,NULL,NULL,24990000.00,26990000.00,8,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,1,'IPH17-BLK-512','Black',NULL,512,6.3,NULL,NULL,29990000.00,31990000.00,5,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(4,2,'IPADAIR-SLV-128','Silver',8,128,11.0,NULL,NULL,15990000.00,16990000.00,10,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(5,2,'IPADAIR-BLU-256','Blue',8,256,11.0,NULL,NULL,18990000.00,19990000.00,6,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(6,3,'MBA13-SLV-16-512','Silver',16,512,13.6,'Apple Silicon','Integrated',29990000.00,31990000.00,5,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(7,3,'MBA13-MID-16-512','Midnight',16,512,13.6,'Apple Silicon','Integrated',29990000.00,31990000.00,4,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(8,4,'TUFA15-GRY-16-512','Gray',16,512,15.6,'AMD Ryzen','NVIDIA GeForce',26990000.00,28990000.00,7,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(9,5,'DELL14-SLV-16-512','Silver',16,512,14.0,'Intel Core','Integrated',18990000.00,19990000.00,9,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(10,6,'SGS-BLK-12-256','Black',12,256,6.7,NULL,NULL,21990000.00,23990000.00,11,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(11,7,'XRN-BLU-8-256','Blue',8,256,6.7,NULL,NULL,7990000.00,8990000.00,15,1,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `brand_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `slug` varchar(280) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `description` text COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `specifications` json DEFAULT NULL,
  `status` enum('draft','active','archived') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'draft',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_category_status` (`category_id`,`status`),
  KEY `idx_products_brand_status` (`brand_id`,`status`),
  KEY `idx_products_status_created` (`status`,`created_at`),
  KEY `idx_products_name` (`name`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,1,'iPhone 17','iphone-17','A premium smartphone with a high-quality display and advanced camera system.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"display\": \"6.3 inch\", \"operating_system\": \"iOS\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,2,1,'iPad Air 11-inch','ipad-air-11','A lightweight tablet for productivity, creativity, and entertainment.','{\"connectivity\": [\"Wi-Fi\"], \"display\": \"11 inch\", \"operating_system\": \"iPadOS\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,3,1,'MacBook Air 13-inch','macbook-air-13','A thin and lightweight laptop for everyday productivity.','{\"display\": \"13.6 inch\", \"operating_system\": \"macOS\", \"processor_family\": \"Apple Silicon\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(4,5,3,'ASUS TUF Gaming A15','asus-tuf-gaming-a15','A gaming laptop designed for demanding workloads and gaming.','{\"display\": \"15.6 inch\", \"operating_system\": \"Windows 11\", \"processor_family\": \"AMD Ryzen\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(5,3,4,'Dell Inspiron 14','dell-inspiron-14','A versatile laptop for office work and study.','{\"display\": \"14 inch\", \"operating_system\": \"Windows 11\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(6,1,2,'Samsung Galaxy S Series','samsung-galaxy-s-series','A flagship Android smartphone family.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"operating_system\": \"Android\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04'),(7,1,6,'Xiaomi Redmi Note Series','xiaomi-redmi-note-series','A smartphone family focused on everyday value.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"operating_system\": \"Android\"}','active','2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `order_item_id` bigint unsigned DEFAULT NULL,
  `rating` tinyint unsigned NOT NULL,
  `comment` text COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `status` enum('pending','published','hidden') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_reviews_user_order_item` (`user_id`,`order_item_id`),
  KEY `idx_reviews_product_status_created` (`product_id`,`status`,`created_at`),
  KEY `idx_reviews_user` (`user_id`),
  KEY `fk_reviews_order_item` (`order_item_id`),
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_order_item` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,2,1,1,5,'Good product and fast delivery. Demo review data.','published','2026-09-20 10:00:00','2026-10-12 12:58:05'),(2,3,3,NULL,4,'Looks premium and works well for everyday tasks. Demo review data.','pending','2026-09-21 11:00:00','2026-10-12 12:58:05');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_addresses`
--

DROP TABLE IF EXISTS `user_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_addresses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `recipient_name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `province` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `district` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ward` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `address_line` varchar(255) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_user_addresses_user` (`user_id`),
  KEY `idx_user_addresses_default` (`user_id`,`is_default`),
  CONSTRAINT `fk_user_addresses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_addresses`
--

LOCK TABLES `user_addresses` WRITE;
/*!40000 ALTER TABLE `user_addresses` DISABLE KEYS */;
INSERT INTO `user_addresses` VALUES (1,2,'Nguyen Minh Anh','0900000002','Can Tho','Ninh Kieu','An Hoa','12 Nguyen Trai',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,2,'Nguyen Minh Anh','0900000002','Ho Chi Minh City','District 1','Ben Nghe','25 Le Loi',0,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,3,'Tran Quoc Bao','0900000003','Can Tho','Cai Rang','Hung Phu','88 Mau Than',1,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `user_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `role` enum('customer','admin') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'customer',
  `status` enum('active','blocked') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'active',
  `email_verified_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  KEY `idx_users_role_status` (`role`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Store Admin','admin@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000001','admin','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,'Nguyen Minh Anh','minhanh@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000002','customer','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,'Tran Quoc Bao','quocbao@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000003','customer','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlists` (
  `user_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`product_id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_wishlists_product` (`product_id`),
  CONSTRAINT `fk_wishlists_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wishlists_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
INSERT INTO `wishlists` VALUES (2,3,'2026-10-12 12:58:04'),(2,4,'2026-10-12 12:58:04'),(3,1,'2026-10-12 12:58:04');
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-12 20:13:38
