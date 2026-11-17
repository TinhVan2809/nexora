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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=300002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (1,1,1,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,1,4,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,2,9,1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(90002,90002,90003,3,'2026-10-27 08:36:21','2026-10-28 01:58:55'),(150002,90002,150003,1,'2026-10-28 01:56:22','2026-10-28 01:56:22'),(270002,30002,120003,1,'2026-11-15 16:06:01','2026-11-15 16:06:01');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=300002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,2,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,3,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(30002,2060002,'2026-10-26 06:31:46','2026-10-26 06:31:46'),(90002,30002,'2026-10-27 08:36:21','2026-10-27 08:36:21');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=60002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,'iPhone 17','IPH17-BLK-256','{\"color\": \"Black\", \"storage_gb\": 256}',24990000.00,1,24990000.00,'2026-10-12 12:58:05'),(30002,30002,1,'iPhone 17','IPH17-BLK-256','{\"color\": \"Black\", \"cpu\": null, \"gpu\": null, \"ram_gb\": 6, \"screen_size_in\": \"6.3\", \"storage_gb\": 256}',24990000.00,1,24990000.00,'2026-11-14 16:08:59');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_outbox`
--

DROP TABLE IF EXISTS `order_outbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_outbox` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `event_name` varchar(80) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `payload` json NOT NULL,
  `attempts` int unsigned NOT NULL DEFAULT '0',
  `lock_token` char(36) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `locked_until` datetime DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_order_outbox_pending` (`published_at`,`locked_until`,`id`),
  KEY `fk_order_outbox_order` (`order_id`),
  CONSTRAINT `fk_order_outbox_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_outbox`
--

LOCK TABLES `order_outbox` WRITE;
/*!40000 ALTER TABLE `order_outbox` DISABLE KEYS */;
INSERT INTO `order_outbox` VALUES (1,30002,'order.created','{\"orderCode\": \"NX-MWGLOXVU-1E2663F8\", \"orderId\": 30002, \"status\": \"pending\", \"userId\": 2060002}',1,NULL,NULL,'2026-11-14 16:09:00','2026-11-14 16:08:59'),(2,30002,'order.status_changed','{\"orderCode\": \"NX-MWGLOXVU-1E2663F8\", \"orderId\": 30002, \"status\": \"confirmed\", \"userId\": 2060002}',1,NULL,NULL,'2026-11-14 16:10:25','2026-11-14 16:10:24');
/*!40000 ALTER TABLE `order_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_status_history`
--

DROP TABLE IF EXISTS `order_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_status_history` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `actor_user_id` bigint unsigned NOT NULL,
  `from_status` varchar(30) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `to_status` varchar(30) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `note` varchar(500) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  KEY `idx_order_status_history_order` (`order_id`,`created_at`),
  KEY `fk_order_status_history_actor` (`actor_user_id`),
  CONSTRAINT `fk_order_status_history_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_order_status_history_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_status_history`
--

LOCK TABLES `order_status_history` WRITE;
/*!40000 ALTER TABLE `order_status_history` DISABLE KEYS */;
INSERT INTO `order_status_history` VALUES (1,30002,2060002,'pending','confirmed',NULL,'2026-11-14 16:10:24');
/*!40000 ALTER TABLE `order_status_history` ENABLE KEYS */;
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
  `status` enum('pending','confirmed','processing','shipped','delivered','cancelled','payment_failed','refunded','return_requested','returned') COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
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
  `idempotency_key` varchar(100) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `request_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin DEFAULT NULL,
  `shipping_method_id` bigint unsigned DEFAULT NULL,
  `shipping_method_name` varchar(100) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `tax_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_orders_order_code` (`order_code`),
  KEY `idx_orders_user_created` (`user_id`,`created_at`),
  KEY `idx_orders_status_created` (`status`,`created_at`),
  UNIQUE KEY `uq_orders_user_idempotency` (`user_id`,`idempotency_key`),
  KEY `idx_orders_shipping_method` (`shipping_method_id`),
  KEY `fk_orders_shipping_method` (`shipping_method_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_shipping_method` FOREIGN KEY (`shipping_method_id`) REFERENCES `shipping_methods` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=60002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'ORD-DEMO-0001',2,'delivered',24990000.00,0.00,30000.00,25020000.00,'Nguyen Minh Anh','0900000002','{\"address_line\": \"12 Nguyen Trai\", \"district\": \"Ninh Kieu\", \"province\": \"Can Tho\", \"ward\": \"An Hoa\"}','Demo historical order','2026-09-15 09:30:00','2026-10-12 12:58:05',NULL,NULL,NULL,NULL,0.00),(30002,'NX-MWGLOXVU-1E2663F8',2060002,'confirmed',24990000.00,0.00,30000.00,25020000.00,'Tinh Van','0818177533','{\"address_line\": \"Ap Dau Sau\", \"district\": \"Phu Tan\", \"phone\": \"0818177533\", \"province\": \"Can Tho\", \"recipient_name\": \"Tinh Van\", \"ward\": \"Tan Hai\"}',NULL,'2026-11-14 16:08:59','2026-11-14 16:10:24','4dc2089f-efc8-4070-b44f-e12152c694e8','d6ac8d654f5297abd94211fc74881c86d8385232655e9e60c6858957bb0a2fef',1,'Giao hàng tiêu chuẩn',0.00);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=60002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'cod',25020000.00,'paid','DEMO-COD-ORD-DEMO-0001','2026-09-18 15:00:00','2026-10-12 12:58:05','2026-10-12 12:58:05'),(30002,30002,'cod',25020000.00,'pending',NULL,NULL,'2026-11-14 16:08:59','2026-11-14 16:08:59');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=300002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (30002,30002,NULL,'/uploads/products/c16d3382-cbae-43e4-ac2b-c15161b16645.webp',NULL,0,1,'2026-10-17 07:39:33'),(30003,30003,NULL,'/uploads/products/bcee7550-609e-4996-af83-860a41184b7b.webp',NULL,0,1,'2026-10-17 08:06:32'),(60002,30002,60002,'/uploads/products/6d054cef-7f8f-4d48-ae41-ebe472efd589.webp',NULL,0,0,'2026-10-25 14:06:08'),(90002,1,1,'/uploads/products/13ea0de6-2b90-4abd-b3bb-9a8282a9a08f.webp',NULL,0,0,'2026-10-25 14:21:40'),(90003,2,4,'/uploads/products/3f9d69fa-4500-41f9-b122-10284cfb2926.webp',NULL,0,0,'2026-10-25 14:27:37'),(90004,2,5,'/uploads/products/a8a281a9-1045-4f7f-b958-4bcaead5544b.webp',NULL,0,0,'2026-10-25 14:28:18'),(90005,3,6,'/uploads/products/71912724-7483-4043-91d9-2f3572d1dc10.webp',NULL,0,0,'2026-10-25 14:28:55'),(90006,3,7,'/uploads/products/9d6fd35a-7f04-4327-af78-ca428b35ed05.webp',NULL,0,0,'2026-10-25 14:29:44'),(90007,4,8,'/uploads/products/28ffbd02-8b2e-4432-9b81-b0386e7cbe5b.webp',NULL,0,0,'2026-10-25 14:30:28'),(90008,5,9,'/uploads/products/9acbc47c-fcdd-4fe8-ada3-b15c066594c4.webp',NULL,0,0,'2026-10-25 14:30:59'),(90009,6,10,'/uploads/products/855655e1-a4bc-4fa7-a04b-340088201e11.webp',NULL,0,0,'2026-10-25 14:31:24'),(90010,7,11,'/uploads/products/7fa3acaf-01b7-4b1c-9e89-251be3150330.webp',NULL,0,0,'2026-10-25 14:32:16'),(90011,60002,NULL,'/uploads/products/38e4f553-faad-4361-b9d2-3b0531bfc846.webp',NULL,0,1,'2026-10-25 14:34:45'),(90012,60003,NULL,'/uploads/products/0dd1b30a-ad82-4fbb-81d4-a8caf9f42508.webp',NULL,0,1,'2026-10-25 14:47:45'),(120002,90002,NULL,'/uploads/products/a9ad2e46-ad64-45ed-b6ca-81610dd673aa.webp',NULL,0,1,'2026-10-25 15:34:23'),(120003,30002,30002,'/uploads/products/5e53620b-0d2b-4489-90d8-dcd2fc711118.webp',NULL,0,0,'2026-10-25 15:57:08'),(120004,90003,NULL,'/uploads/products/c6c8811c-faa9-4b7c-bb51-f43427c656e8.webp',NULL,0,1,'2026-10-25 15:58:28'),(150002,60003,90003,'/uploads/products/4f66e49d-211b-4dae-9847-95a720a1b0d8.webp',NULL,0,0,'2026-10-26 05:57:05'),(150003,60003,150002,'/uploads/products/d6cc5ced-0ab8-4ddb-9ad0-ddfddab81a8a.webp',NULL,0,0,'2026-10-26 05:59:31'),(150004,90002,150003,'/uploads/products/fc7f9f3d-725f-4719-ab9f-cb81f6106948.webp',NULL,0,0,'2026-10-26 06:03:58'),(180002,90002,120002,'/uploads/products/de859b30-6021-4ec5-b2a1-f814dbae82f1.webp',NULL,0,0,'2026-10-26 06:28:45'),(210002,1,2,'/uploads/products/71c95e8e-5173-40f0-9e25-ef89ea0d6a3e.webp',NULL,0,0,'2026-10-26 07:32:07'),(210003,1,3,'/uploads/products/75bf39dc-2d44-4e93-b4d3-d995f064a4e0.webp',NULL,0,0,'2026-10-26 07:32:23'),(240002,60003,180003,'/uploads/products/7f8cc3b0-ed66-4d26-8547-fa809e5b3502.webp',NULL,0,0,'2026-10-27 05:38:53'),(270002,90003,120003,'/uploads/products/de03bb46-c928-4121-885d-0b7a590177b6.webp',NULL,0,0,'2026-10-28 06:32:55');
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
  `camera` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `operating_system` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `dimensions` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `warranty` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `processor` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `battery` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `connectivity` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `in_the_box` varchar(50) COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_product_variants_sku` (`sku`),
  UNIQUE KEY `uq_product_variant_configuration` (`product_id`,`color`,`ram_gb`,`storage_gb`),
  KEY `idx_variants_product_active` (`product_id`,`is_active`),
  KEY `idx_variants_price_active` (`is_active`,`price`),
  KEY `idx_variants_stock` (`stock_quantity`),
  CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=210002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES (1,1,'IPH17-BLK-256','Black',6,256,6.3,NULL,NULL,24990000.00,26990000.00,11,1,'2026-10-12 12:58:04','2026-11-14 16:08:59',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2,1,'IPH17-WHT-256','White',6,256,6.3,NULL,NULL,24990000.00,26990000.00,8,1,'2026-10-12 12:58:04','2026-10-26 07:32:07',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(3,1,'IPH17-BLK-512','Black',6,512,6.3,'Apple A15','Apple',29990000.00,31990000.00,5,1,'2026-10-12 12:58:04','2026-10-26 07:32:23',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(4,2,'IPADAIR-SLV-128','Silver',8,128,11.0,NULL,NULL,15990000.00,16990000.00,10,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(5,2,'IPADAIR-BLU-256','Blue',8,256,11.0,NULL,NULL,18990000.00,19990000.00,6,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(6,3,'MBA13-SLV-16-512','Silver',16,512,13.6,'Apple Silicon','Integrated',29990000.00,31990000.00,5,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(7,3,'MBA13-MID-16-512','Midnight',16,512,13.6,'Apple Silicon','Integrated',29990000.00,31990000.00,4,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(8,4,'TUFA15-GRY-16-512','Gray',16,512,15.6,'AMD Ryzen','NVIDIA GeForce',26990000.00,28990000.00,7,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(9,5,'DELL14-SLV-16-512','Silver',16,512,14.0,'Intel Core','Integrated',18990000.00,19990000.00,9,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(10,6,'SGS-BLK-12-256','Black',12,256,6.7,NULL,NULL,21990000.00,23990000.00,11,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(11,7,'XRN-BLU-8-256','Blue',8,256,6.7,NULL,NULL,7990000.00,8990000.00,15,1,'2026-10-12 12:58:04','2026-10-12 12:58:04',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(30002,30002,'IP-15P-512-BLK','Red',8,512,16.0,'Apple A15','Apple',15000000.00,15500000.00,10,1,'2026-10-17 07:39:33','2026-11-04 05:09:03',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(30003,30003,'PC-TUF-512-BLK','Đen',16,512,15.6,'Core intel 5 12500k','RTX 3060 Ti',20000000.00,21000000.00,10,1,'2026-10-17 08:06:32','2026-10-17 08:06:32',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(60002,30002,'IP15-256-WHI','White',6,256,6.2,'Apple A15','Apple',9000000.00,9999999.99,9,1,'2026-10-25 14:06:08','2026-10-25 14:06:08',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(90002,60002,'IP18-512-WHI','White',8,512,6.2,'Apple A18','Apple',48000000.00,50000000.00,10,1,'2026-10-25 14:34:45','2026-10-25 14:34:45',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(90003,60003,'IP14-512-BLK','Violet',6,512,6.2,'Apple A14','Apple',18000000.00,20000000.00,9,1,'2026-10-25 14:47:45','2026-10-26 05:57:05',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(120002,90002,'IP13-256-BLK','Black',6,512,6.2,'Apple A14','Apple',9000000.00,10000000.00,11,1,'2026-10-25 15:34:23','2026-11-04 05:10:40',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(120003,90003,'IP15-256-RED','Red',8,256,6.2,'Apple A15','Apple',15000000.00,16000000.00,7,1,'2026-10-25 15:58:28','2026-10-25 15:58:28',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(150002,60003,'IP14-256-VIO','Violet',6,256,6.2,'Apple A14','Apple',17000000.00,18000000.00,8,1,'2026-10-26 05:59:31','2026-10-26 05:59:31',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(150003,90002,'IP13-256-GRE','Green',6,256,6.2,'Apple A14','Apple',9000000.00,10000000.00,4,1,'2026-10-26 06:03:58','2026-11-04 05:12:37',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(180003,60003,'IP14PM-512-BLK','Black',6,512,6.2,'Apple A18','Apple',17000000.00,18000000.00,10,1,'2026-10-27 05:38:53','2026-10-27 05:38:53',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=120002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,1,'iPhone 17','iphone-17','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"display\": \"6.3 inch\", \"operating_system\": \"iOS\"}','active','2026-10-12 12:58:04','2026-10-27 05:34:49'),(2,2,1,'iPad Air 11-inch','ipad-air-11','A lightweight tablet for productivity, creativity, and entertainment.','{\"connectivity\": [\"Wi-Fi\"], \"display\": \"11 inch\", \"operating_system\": \"iPadOS\"}','archived','2026-10-12 12:58:04','2026-10-25 14:59:42'),(3,3,1,'MacBook Air 13-inch','macbook-air-13','A thin and lightweight laptop for everyday productivity.','{\"display\": \"13.6 inch\", \"operating_system\": \"macOS\", \"processor_family\": \"Apple Silicon\"}','archived','2026-10-12 12:58:04','2026-10-25 14:59:38'),(4,5,3,'ASUS TUF Gaming A15','asus-tuf-gaming-a15','A gaming laptop designed for demanding workloads and gaming.','{\"display\": \"15.6 inch\", \"operating_system\": \"Windows 11\", \"processor_family\": \"AMD Ryzen\"}','archived','2026-10-12 12:58:04','2026-10-25 14:59:40'),(5,3,4,'Dell Inspiron 14','dell-inspiron-14','A versatile laptop for office work and study.','{\"display\": \"14 inch\", \"operating_system\": \"Windows 11\"}','archived','2026-10-12 12:58:04','2026-10-25 14:59:34'),(6,1,2,'Samsung Galaxy S Series','samsung-galaxy-s-series','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"operating_system\": \"Android\"}','active','2026-10-12 12:58:04','2026-10-27 05:34:55'),(7,1,6,'Xiaomi Redmi Note Series','xiaomi-redmi-note-series','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.','{\"connectivity\": [\"5G\", \"Wi-Fi\"], \"operating_system\": \"Android\"}','active','2026-10-12 12:58:04','2026-10-27 05:35:00'),(30002,1,1,'Iphone 15 Pro Max','iphone-15-pro-max','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.',NULL,'draft','2026-10-17 07:39:33','2026-10-27 05:35:05'),(30003,5,3,'Laptop TUF Gaming 3','laptop-tuf-gaming-3','',NULL,'archived','2026-10-17 08:06:32','2026-10-25 14:59:26'),(60002,1,1,'iPhone 18 Pro Max','iphone-18-pro-max','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.',NULL,'draft','2026-10-25 14:34:45','2026-10-27 05:35:14'),(60003,1,1,'iPhone 14 Pro Max','iphone-14-pro-max','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.',NULL,'draft','2026-10-25 14:47:45','2026-10-26 13:53:50'),(90002,1,1,'iPhone 14 Pro','iphone-14-pro','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.',NULL,'draft','2026-10-25 15:34:23','2026-11-04 05:13:36'),(90003,1,1,'iPhone 15 Pro','iphone-15-pro','Experience next-generation performance with a brilliant high-refresh-rate display, an advanced multi-camera system, and all-day battery life—engineered for demanding work and effortless play.',NULL,'draft','2026-10-25 15:58:27','2026-10-27 05:34:43');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `token_version` int unsigned NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_refresh_tokens_hash` (`token_hash`),
  KEY `idx_refresh_tokens_expiry` (`expires_at`),
  KEY `idx_refresh_tokens_user_expiry` (`user_id`,`expires_at`),
  CONSTRAINT `fk_refresh_tokens_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=1022327;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (134216,2060002,'00fa1cda336d0c7a4bd764764b72609cb5e636c7f0e4d7a749d97f38ca50b6cd',0,'2026-11-01 13:48:48','2026-10-25 13:48:49'),(134217,2060002,'9064ea1b8be702a23cada829f0004cd0cd83be3d029473be3d5a3c1e8e324623',0,'2026-11-01 14:04:36','2026-10-25 14:04:37'),(164218,2060002,'f83e6ecb28b10d46e43a05ffe75f52e34cb3d5808f208f8af0db718c5d707e10',0,'2026-11-01 14:47:45','2026-10-25 14:47:45'),(194216,2060002,'5af0b8928586f411d453660b75ed0d7cd6353af2502ae9ea0707f2f780d9e3a7',0,'2026-11-01 15:32:11','2026-10-25 15:32:12'),(194217,2060002,'80b81efa68bbac919be74664bf571479189ec4943e54388c0ac9f3b6d54eb50d',0,'2026-11-01 15:55:15','2026-10-25 15:55:15'),(194218,2060002,'a4878f455b959c4c31661eb7e01d0ec604446ff497a385ac399e1439f16971a3',0,'2026-11-01 15:55:17','2026-10-25 15:55:17'),(272327,2060002,'364364a7b3150fc1b772140ab55f4bda474d8208171e1e6999194cc1ac683831',0,'2026-11-02 06:28:38','2026-10-26 06:28:38'),(302327,2060002,'4a85b478337075048a6b9e6d6b43e92a25c3a1488157525b20568d281be9658a',0,'2026-11-02 07:21:47','2026-10-26 07:21:47'),(302328,2060002,'335d0e21d8536ef85ecd455a840ee85c0c27ab399e6e7f3bdff1b6aeb19ed5a8',0,'2026-11-02 07:21:52','2026-10-26 07:21:52'),(332327,2060002,'0b9418f8dbe89991d6fdc4c269beb28184f943cd96a10f2cff765dd003ba05c3',0,'2026-11-02 13:53:22','2026-10-26 13:53:22'),(362327,2060002,'3b2c4be581db23e93dd0edbcfd12b848f8b7706715bd8f3b7720aee2a5081fa3',0,'2026-11-02 14:21:09','2026-10-26 14:21:09'),(392328,2060002,'3e83e485600139c0852630cd1709e54408f4c688ee4b0260788cc6b4e01f697b',0,'2026-11-03 06:09:49','2026-10-27 06:09:50'),(392329,2060002,'dae50ddca74185ec8d5f1bb26936f7e2bb403822fd3f338a6743bdf66a2db41b',0,'2026-11-03 06:25:56','2026-10-27 06:25:56'),(392330,2060002,'0b0e9238c11c4950cf4edb5aae909a2a3881cb8002749e9030c6ee7f5b21872b',0,'2026-11-03 06:25:57','2026-10-27 06:25:58'),(422327,2060002,'2ea3d66aa219749abfa4d30887ca2b6ebff9b553a4f96f29589d45338157cf0f',0,'2026-11-03 07:04:01','2026-10-27 07:04:02'),(452327,30002,'f0da4d95fa09e1c4c1dc6bd038f9ca02d2b4c3f8c0bb907157761093cbd81c05',0,'2026-11-03 08:33:58','2026-10-27 08:33:59'),(452329,30002,'ca53222704be71bc5f611f3e4d7db885e4f2d2e5bb2325b15171b4a5fcc2c7d1',0,'2026-11-03 08:52:50','2026-10-27 08:52:51'),(482327,30002,'57b6cfc61dd8d7851071480b30cb5683a6e2acb497792fc4dcde684391b5bc3a',0,'2026-11-04 01:26:53','2026-10-28 01:26:54'),(572327,30002,'cb595d847b68f9b0011253e7c801da4a7f8ba6922b2d8620529bb54e675a3c68',0,'2026-11-04 05:01:25','2026-10-28 05:01:27'),(632327,2060002,'58ae2bb9a26e2a08bea8315b1cd085efe10d78296151fc16fdf1936433929f2e',0,'2026-11-04 05:37:48','2026-10-28 05:37:49'),(992327,2060002,'b37389578ffa3ec872399702c417dec1180f6d299e0ccc75d6eee6b777685e50',0,'2026-11-24 13:45:40','2026-11-17 13:45:41');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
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
-- Table structure for table `shipping_methods`
--

DROP TABLE IF EXISTS `shipping_methods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shipping_methods` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(40) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_shipping_methods_code` (`code`),
  KEY `idx_shipping_methods_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=30001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shipping_methods`
--

LOCK TABLES `shipping_methods` WRITE;
/*!40000 ALTER TABLE `shipping_methods` DISABLE KEYS */;
INSERT INTO `shipping_methods` VALUES (1,'standard','Giao hàng tiêu chuẩn',30000.00,1,'2026-11-06 05:49:52','2026-11-06 05:49:52'),(2,'express','Giao hàng nhanh',60000.00,1,'2026-11-06 05:49:52','2026-11-06 05:49:52');
/*!40000 ALTER TABLE `shipping_methods` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=120002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_addresses`
--

LOCK TABLES `user_addresses` WRITE;
/*!40000 ALTER TABLE `user_addresses` DISABLE KEYS */;
INSERT INTO `user_addresses` VALUES (1,2,'Nguyen Minh Anh','0900000002','Can Tho','Ninh Kieu','An Hoa','12 Nguyen Trai',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(2,2,'Nguyen Minh Anh','0900000002','Ho Chi Minh City','District 1','Ben Nghe','25 Le Loi',0,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(3,3,'Tran Quoc Bao','0900000003','Can Tho','Cai Rang','Hung Phu','88 Mau Than',1,'2026-10-12 12:58:04','2026-10-12 12:58:04'),(90002,2060002,'Tinh Van','0818177533','Can Tho','Phu Tan','Tan Hai','Ap Dau Sau',0,'2026-11-14 16:08:59','2026-11-14 16:08:59');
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
  `token_version` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  KEY `idx_users_role_status` (`role`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci AUTO_INCREMENT=2090002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Store Admin','admin@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000001','admin','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04',0),(2,'Nguyen Minh Anh','minhanh@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000002','customer','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04',0),(3,'Tran Quoc Bao','quocbao@example.com','REPLACE_WITH_REAL_ARGON2ID_OR_BCRYPT_HASH','0900000003','customer','active',NULL,'2026-10-12 12:58:04','2026-10-12 12:58:04',0),(30002,'Lữ Văn Tính','tinhnexora@gmail.com','$2b$10$lnWK2tCPxPM5kW2JtQVdaeSY9gwwljNdg2rZHwtGCzuAnXg5NJ58a','0818177533','customer','active',NULL,'2026-10-15 08:43:09','2026-10-15 08:43:09',0),(2030002,'Tính Văn','tinhlu703@gmail.com','$2b$10$fnJyqCGFjwvS4ryBIc36G.zFqJQ2SaeEhtkkgDF1YkLwY9rYmlci.','0813502953','customer','active',NULL,'2026-10-15 08:54:34','2026-10-15 08:54:34',0),(2060002,'Tính Văn','admin@gmail.com','$2b$10$/7geE5V6qjqTluw/IufMJ.gRb7tENfs2eYMEZ8IedqrhzhDoJQIFy','0818177511','admin','active',NULL,'2026-10-17 05:59:12','2026-10-17 06:00:11',0);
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

-- Dump completed on 2026-11-17 20:56:31
