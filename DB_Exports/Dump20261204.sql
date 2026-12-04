CREATE DATABASE  IF NOT EXISTS `ucu_lost_and_found` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `ucu_lost_and_found`;
-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ucu_lost_and_found
-- ------------------------------------------------------
-- Server version	8.0.45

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
-- Table structure for table `items`
--

DROP TABLE IF EXISTS `items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `location` varchar(100) NOT NULL,
  `item_date` date NOT NULL,
  `status` enum('Available','Claim Pending','Lost Report','Claimed / Returned') DEFAULT 'Available',
  `claimed_by` varchar(100) DEFAULT NULL,
  `reported_by` varchar(100) DEFAULT NULL,
  `claim_proof` text,
  `image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `items`
--

LOCK TABLES `items` WRITE;
/*!40000 ALTER TABLE `items` DISABLE KEYS */;
INSERT INTO `items` VALUES (11,'reading glasses (Lost Report)','they were black in color — Reported by MBA8846','Main Library','2026-12-03','Lost Report','MBA8846','MBA8846',NULL,'/uploads/1796300066892-glasses.jpeg','2026-12-03 12:14:26'),(12,'shoes (Lost Report)','they were blue in color — Reported by MBA8846','Agape Field','2026-11-20','Lost Report','MBA8846','MBA8846',NULL,'/uploads/1796300182214-1200.jpeg','2026-12-03 12:16:22'),(13,'lenovo charger (Lost Report)','it was a white lenovo charger — Reported by MBA8846','Chapel','2026-11-28','Lost Report','MBA8846','MBA8846',NULL,'/uploads/1796300278021-charger.jpeg','2026-12-03 12:17:58'),(16,'Garden (Lost Report)','Green — Reported by MBA9072','Main Library','2026-12-04','Lost Report','MBA9072','MBA9072',NULL,'/uploads/1796370686964-1200.jpeg','2026-12-04 07:51:26'),(17,'phone','cracked screen — Reported by MBA3212','Chapel','2026-11-30','Available',NULL,'MBA3212',NULL,'/uploads/1796371021143-charger.jpeg','2026-12-04 07:57:01');
/*!40000 ALTER TABLE `items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_code` varchar(20) NOT NULL,
  `identifier` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('Student','Security / Desk Staff','Admin') DEFAULT 'Student',
  `status` enum('Active','Suspended') DEFAULT 'Active',
  `joined_date` date DEFAULT (curdate()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_code` (`user_code`),
  UNIQUE KEY `identifier` (`identifier`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (2,'USR-002','STAFF-104','Mukasa Peter','pmukasa@ucu.ac.ug','$2b$10$r5DfIx8BgYofGkX5x9vo/Oyofiey.y.5In.NgyoCbveDnYwJmX.4C','Admin','Active','2026-11-27'),(3,'USR-526','MBA9072','Owori Grace','101whitedove@gmail.com','$2b$10$y.h35YE1aZ8BYlt81iUGeuGMXz5WXfwNdi3lK4hXRneZeFDZnzSw6','Student','Active','2026-11-27'),(4,'USR-866','STUDENT2','Student','student@lostandfound.ucu.ac.ug','$2b$10$FApNz/TuKf6VeTDLtXe.UupgEmASkwHMOgTeXHO020cy4zLx0OV4y','Student','Active','2026-11-27'),(6,'USR-830','MBA8846','odeke joel','mba8846@gmail.com','$2b$10$D5KZc53t43ln429FB7Bg1OKY/dmN0t4RhqQyurucOwRjMy4kx2EFi','Student','Active','2026-12-03'),(7,'USR-845','MBA8844','egamu timothy','egamutj@gmail.com','$2b$10$hgbyA1araCW7Cjc7ufbh6uv0REtG72YfYSo.2exkZxL61VFMsptn.','Student','Active','2026-12-03'),(8,'USR-467','MBB8848','egamu timothy','timodrains@gmail.com','$2b$10$K3UchTTRdhv/tOd8KyqD8u5vBvSHmk4Wcu4Y8QRAqhTIwbnTseZGO','Security / Desk Staff','Active','2026-12-03'),(10,'USR-631','MBA3212','john','m3212@gmail.com','$2b$10$HmGDno/nXj.TIqUW5BxKwO4svJwS/sLPq9K1aydskwLYjqu8hPduK','Student','Active','2026-12-04'),(12,'USR-818','OJILGRACE','Owori Grace','ojilgrace@gmail.com','$2b$10$8WeugbOk4mMJPqXuFklToOrduSl2OHsleSg6q.DUsJX9Ga.06SK6e','Student','Active','2026-12-04');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04 14:36:05
