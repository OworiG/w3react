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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (2,'USR-002','STAFF-104','Mukasa Peter','pmukasa@ucu.ac.ug','$2b$10$r5DfIx8BgYofGkX5x9vo/Oyofiey.y.5In.NgyoCbveDnYwJmX.4C','Admin','Active','2026-11-27'),(3,'USR-526','MBA9072','Owori Grace','101whitedove@gmail.com','$2b$10$y.h35YE1aZ8BYlt81iUGeuGMXz5WXfwNdi3lK4hXRneZeFDZnzSw6','Student','Active','2026-11-27'),(4,'USR-866','STUDENT2','Student','student@lostandfound.ucu.ac.ug','$2b$10$FApNz/TuKf6VeTDLtXe.UupgEmASkwHMOgTeXHO020cy4zLx0OV4y','Student','Active','2026-11-27'),(6,'USR-830','MBA8846','odeke joel','mba8846@gmail.com','$2b$10$D5KZc53t43ln429FB7Bg1OKY/dmN0t4RhqQyurucOwRjMy4kx2EFi','Student','Active','2026-12-03'),(7,'USR-845','MBA8844','egamu timothy','egamutj@gmail.com','$2b$10$hgbyA1araCW7Cjc7ufbh6uv0REtG72YfYSo.2exkZxL61VFMsptn.','Student','Active','2026-12-03'),(8,'USR-467','MBB8848','egamu timothy','timodrains@gmail.com','$2b$10$K3UchTTRdhv/tOd8KyqD8u5vBvSHmk4Wcu4Y8QRAqhTIwbnTseZGO','Security / Desk Staff','Active','2026-12-03');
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

-- Dump completed on 2026-12-03 20:06:33
