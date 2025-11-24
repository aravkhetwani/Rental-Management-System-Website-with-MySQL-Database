-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: new_db
-- ------------------------------------------------------
-- Server version	8.0.43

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
-- Table structure for table `contract`
--

DROP TABLE IF EXISTS `contract`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contract` (
  `Contract_ID` int NOT NULL AUTO_INCREMENT,
  `Property_ID` int DEFAULT NULL,
  `Start_Date` date NOT NULL,
  `End_Date` date NOT NULL,
  `Deposit_Amount` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`Contract_ID`),
  UNIQUE KEY `Property_ID` (`Property_ID`),
  CONSTRAINT `fk_contract_property` FOREIGN KEY (`Property_ID`) REFERENCES `property` (`Property_ID`),
  CONSTRAINT `contract_chk_1` CHECK ((`Deposit_Amount` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=405 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contract`
--

LOCK TABLES `contract` WRITE;
/*!40000 ALTER TABLE `contract` DISABLE KEYS */;
INSERT INTO `contract` VALUES (201,101,'2025-01-01','2026-01-01',50000.00),(301,103,'2023-06-12','2024-04-15',100000.00),(401,104,'2025-01-12','2025-12-15',40000.00),(402,102,'2025-11-23','2026-11-23',50000.00),(403,109,'2025-11-23','2026-11-23',50000.00),(404,118,'2025-11-24','2026-11-24',50000.00);
/*!40000 ALTER TABLE `contract` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `facility`
--

DROP TABLE IF EXISTS `facility`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `facility` (
  `Facility_ID` int NOT NULL,
  `Property_ID` int NOT NULL,
  `Availability_Status` varchar(5) DEFAULT NULL,
  `Facility_Name` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`Facility_ID`),
  UNIQUE KEY `Property_ID` (`Property_ID`),
  CONSTRAINT `fk_facility_property` FOREIGN KEY (`Property_ID`) REFERENCES `property` (`Property_ID`),
  CONSTRAINT `facility_chk_1` CHECK ((`Availability_Status` in (_utf8mb4'Yes',_utf8mb4'No')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `facility`
--

LOCK TABLES `facility` WRITE;
/*!40000 ALTER TABLE `facility` DISABLE KEYS */;
INSERT INTO `facility` VALUES (1,107,'Yes','Parking'),(2,111,'Yes','Parking'),(3,112,'Yes','Parking'),(4,113,'Yes','Gym'),(5,114,'Yes','Gym'),(6,115,'Yes','Gym'),(7,116,'Yes','Parking');
/*!40000 ALTER TABLE `facility` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `landlord`
--

DROP TABLE IF EXISTS `landlord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `landlord` (
  `Landlord_ID` int NOT NULL,
  `Aadhar_Number` varchar(20) NOT NULL,
  `First_Name` varchar(50) NOT NULL,
  `Middle_Name` varchar(50) DEFAULT NULL,
  `Last_Name` varchar(50) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Date_Of_Birth` date NOT NULL,
  `Rating` decimal(3,2) DEFAULT NULL,
  `App_Version` varchar(20) NOT NULL,
  `Manager_ID` int DEFAULT NULL,
  PRIMARY KEY (`Landlord_ID`),
  UNIQUE KEY `Aadhar_Number` (`Aadhar_Number`),
  UNIQUE KEY `Email` (`Email`),
  KEY `fk_landlord_app` (`App_Version`),
  KEY `fk_landlord_manager` (`Manager_ID`),
  CONSTRAINT `fk_landlord_app` FOREIGN KEY (`App_Version`) REFERENCES `rentalmanagementapp` (`App_Version`),
  CONSTRAINT `fk_landlord_manager` FOREIGN KEY (`Manager_ID`) REFERENCES `relationship_manager` (`Manager_ID`),
  CONSTRAINT `Landlord_chk_1` CHECK (((`Rating` >= 0) and (`Rating` <= 5))),
  CONSTRAINT `Landlord_chk_2` CHECK (((`Rating` >= 0) and (`Rating` <= 5))),
  CONSTRAINT `Landlord_chk_3` CHECK (((`Rating` >= 0) and (`Rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `landlord`
--

LOCK TABLES `landlord` WRITE;
/*!40000 ALTER TABLE `landlord` DISABLE KEYS */;
INSERT INTO `landlord` VALUES (1,'123456789012','Arun','Kumar','Sharma','arun.sharma@example.com','1980-05-15',4.80,'v1.0',101),(2,'987654321098','Priya','Ramesh','Iyer','priya.iyer@example.com','1985-08-22',4.75,'v1.0',102),(3,'112233445566','Rohit','Mahesh','Verma','rohit.verma@example.com','1990-12-05',4.20,'v1.0',103),(4,'556677889900','Sonia','Ramesh','Patel','sonia.patel@example.com','1982-11-05',4.30,'v2.0',104),(5,'667788990011','Vikram','Anil','Shah','vikram.shah@example.com','1979-02-20',4.10,'v2.0',105),(6,'778899001122','Nisha','Raj','Mehta','nisha.mehta@example.com','1987-09-17',4.60,'v1.0',101),(7,'889900112233','Rahul','Kumar','Gupta','rahul.gupta@example.com','1983-12-12',4.50,'v1.2',102),(8,'990011223344','Aditi','Suresh','Iyer','aditi.iyer@example.com','1985-06-30',4.70,'v2.0',103),(9,'101112131415','Rohan','Vikram','Kapoor','rohan.kapoor@example.com','1990-04-22',4.20,'v1.0',104),(10,'111213141516','Meera','Sunil','Rana','meera.rana@example.com','1988-08-08',4.55,'v3.0',105),(12,'567890123456','Neel','Raj','Sharma','neel.sharma@example.com','1986-07-07',3.50,'v2.0',102);
/*!40000 ALTER TABLE `landlord` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `Set_Default_Rating` BEFORE INSERT ON `landlord` FOR EACH ROW SET NEW.Rating = 3.5 */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `landlord_mobile`
--

DROP TABLE IF EXISTS `landlord_mobile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `landlord_mobile` (
  `Landlord_ID` int NOT NULL,
  `Mobile_No` varchar(15) NOT NULL,
  PRIMARY KEY (`Landlord_ID`,`Mobile_No`),
  CONSTRAINT `fk_landlord_mobile` FOREIGN KEY (`Landlord_ID`) REFERENCES `landlord` (`Landlord_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `landlord_mobile`
--

LOCK TABLES `landlord_mobile` WRITE;
/*!40000 ALTER TABLE `landlord_mobile` DISABLE KEYS */;
/*!40000 ALTER TABLE `landlord_mobile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `manager_mobile`
--

DROP TABLE IF EXISTS `manager_mobile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `manager_mobile` (
  `Manager_ID` int DEFAULT NULL,
  `Mobile_No` varchar(15) NOT NULL,
  KEY `Manager_ID` (`Manager_ID`),
  CONSTRAINT `manager_mobile_ibfk_1` FOREIGN KEY (`Manager_ID`) REFERENCES `relationship_manager` (`Manager_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `manager_mobile`
--

LOCK TABLES `manager_mobile` WRITE;
/*!40000 ALTER TABLE `manager_mobile` DISABLE KEYS */;
/*!40000 ALTER TABLE `manager_mobile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment`
--

DROP TABLE IF EXISTS `payment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment` (
  `PaymentID` int NOT NULL,
  `TenantID` int DEFAULT NULL,
  `Amount` int DEFAULT NULL,
  `Frequency` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`PaymentID`),
  KEY `TenantID` (`TenantID`),
  CONSTRAINT `payment_ibfk_1` FOREIGN KEY (`TenantID`) REFERENCES `tenant` (`TenantID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment`
--

LOCK TABLES `payment` WRITE;
/*!40000 ALTER TABLE `payment` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `property`
--

DROP TABLE IF EXISTS `property`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `property` (
  `Property_ID` int NOT NULL,
  `Landlord_ID` int DEFAULT NULL,
  `Verification_Status` varchar(20) NOT NULL,
  `Property_Rating` decimal(3,2) DEFAULT NULL,
  `Cost` decimal(12,2) NOT NULL,
  `Size` varchar(50) DEFAULT NULL,
  `Location` varchar(100) DEFAULT NULL,
  `Floor` int DEFAULT NULL,
  `Street` varchar(100) DEFAULT NULL,
  `Area` varchar(100) DEFAULT NULL,
  `PIN_Code` varchar(10) DEFAULT NULL,
  `Surveyor_ID` int DEFAULT NULL,
  PRIMARY KEY (`Property_ID`),
  KEY `fk_Property_landlord` (`Landlord_ID`),
  KEY `fk_surveyor` (`Surveyor_ID`),
  CONSTRAINT `fk_property_landlord` FOREIGN KEY (`Landlord_ID`) REFERENCES `landlord` (`Landlord_ID`),
  CONSTRAINT `fk_surveyor` FOREIGN KEY (`Surveyor_ID`) REFERENCES `surveyor` (`Surveyor_ID`),
  CONSTRAINT `property_chk_1` CHECK (((`Property_Rating` >= 0) and (`Property_Rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `property`
--

LOCK TABLES `property` WRITE;
/*!40000 ALTER TABLE `property` DISABLE KEYS */;
INSERT INTO `property` VALUES (101,1,'Rented',4.80,25000.00,'2BHK','Andheri',301,'Link Road','Mumbai','400053',NULL),(102,1,'Rented',3.50,1000.00,'1BHK','Andheri',2,'Link Road','Mumbai','400050',NULL),(103,1,'Verified',5.00,50000.00,'3BHK','Bandra',2,'Link Road','Mumbai','400538',NULL),(104,1,'Verified',4.20,55000.00,'1RK','kurla',401,'Azad Road','Mumbai','401561',NULL),(105,1,'Verified',4.20,55000.00,'1RK','Kolhapur',501,'Bg Road','Mumbai','454861',NULL),(106,NULL,'Verified',NULL,100000.00,NULL,'Malad',NULL,NULL,NULL,NULL,NULL),(107,1,'Verified',4.00,2.00,'1','a, a, Mumbai, Maharashtra',4,'a','a','2',201),(108,1,'Verified',5.00,2.00,'1','a, a, Mumbai, Maharashtra',4,'a','a','8',201),(109,1,'Rented',4.00,2.00,'1','a, a, Mumbai, Maharashtra',4,'a','a','11',201),(110,1,'Pending',NULL,1.00,'1','n, n, Mumbai, Maharashtra',1,'n','n','1',201),(111,1,'Pending',NULL,1.00,'1','n, n, Mumbai, Maharashtra',1,'n','n','1',201),(112,1,'Pending',NULL,1.00,'1','n, n, Mumbai, Maharashtra',1,'n','n','1',201),(113,1,'Pending',NULL,2.00,'2','c, c, Mumbai, Maharashtra',2,'c','c','4',201),(114,1,'Pending',NULL,2.00,'2','c, c, Mumbai, Maharashtra',2,'c','c','4',201),(115,1,'Pending',NULL,2.00,'2','c, c, Mumbai, Maharashtra',2,'c','c','4',201),(116,1,'Pending',NULL,2.00,'2','2, 2, Mumbai, Maharashtra',2,'2','2','2',201),(117,1,'Pending',NULL,1.00,'1','1, 1, Mumbai, Maharashtra',1,'1','1','1',201),(118,2,'Rented',4.00,3.00,'3','3, 3, Mumbai, Maharashtra',3,'3','3','3',201);
/*!40000 ALTER TABLE `property` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_property_rented` BEFORE UPDATE ON `property` FOR EACH ROW BEGIN
    IF NEW.Verification_Status = 'Rented'
       AND OLD.Verification_Status <> 'Rented' THEN

        INSERT INTO Contract (Property_ID, Start_Date, End_Date, Deposit_Amount)
        VALUES (
            NEW.Property_ID,
            CURDATE(),
            DATE_ADD(CURDATE(), INTERVAL 1 YEAR),
            50000
        );

    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `relationship_manager`
--

DROP TABLE IF EXISTS `relationship_manager`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `relationship_manager` (
  `Manager_ID` int NOT NULL,
  `First_Name` varchar(50) NOT NULL,
  `Middle_Name` varchar(50) DEFAULT NULL,
  `Last_Name` varchar(50) NOT NULL,
  `Date_Of_Birth` date NOT NULL,
  `Email` varchar(100) NOT NULL,
  PRIMARY KEY (`Manager_ID`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `relationship_manager`
--

LOCK TABLES `relationship_manager` WRITE;
/*!40000 ALTER TABLE `relationship_manager` DISABLE KEYS */;
INSERT INTO `relationship_manager` VALUES (101,'Rohit','Singh','Verma','1975-03-22','rohit.verma@rentalapp.com'),(102,'Anil','Kumar','Sharma','1978-05-18','anil.sharma@rentalapp.com'),(103,'Priya','Ramesh','Patel','1980-11-12','priya.patel@rentalapp.com'),(104,'Vikram','Raj','Gupta','1979-07-22','vikram.gupta@rentalapp.com'),(105,'Neha','Sunil','Mehta','1982-03-05','neha.mehta@rentalapp.com'),(106,'Rohit','Vivek','Singh','1981-12-14','rohit.singh@rentalapp.com'),(107,'Sonia','Anil','Iyer','1983-10-09','sonia.iyer@rentalapp.com'),(108,'Karan','Rajesh','Desai','1985-01-30','karan.desai@rentalapp.com'),(109,'Tanvi','Vikram','Kapoor','1986-05-12','tanvi.kapoor@rentalapp.com'),(110,'Aman','Sunil','Joshi','1984-09-20','aman.joshi@rentalapp.com');
/*!40000 ALTER TABLE `relationship_manager` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rentalmanagementapp`
--

DROP TABLE IF EXISTS `rentalmanagementapp`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rentalmanagementapp` (
  `App_Version` varchar(20) NOT NULL,
  `Application_Name` varchar(100) NOT NULL,
  `Active_Users` int DEFAULT '0',
  PRIMARY KEY (`App_Version`),
  CONSTRAINT `RentalManagementApp_chk_1` CHECK ((`Active_Users` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rentalmanagementapp`
--

LOCK TABLES `rentalmanagementapp` WRITE;
/*!40000 ALTER TABLE `rentalmanagementapp` DISABLE KEYS */;
INSERT INTO `rentalmanagementapp` VALUES ('v1.0','RentalPro Lite',1200),('v1.1','RentalPro Lite',1300),('v1.2','RentalPro Lite',1250),('v2.0','RentalPro Standard',1400),('v2.1','RentalPro Standard',1500),('v2.2','RentalPro Standard',1350),('v3.0','RentalPro Plus',2000),('v3.1','RentalPro Plus',2100),('v3.2','RentalPro Plus',1900),('v3.3','RentalPro Plus',2200);
/*!40000 ALTER TABLE `rentalmanagementapp` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `ReviewID` int NOT NULL,
  `TenantID` int DEFAULT NULL,
  `Date_Posted` varchar(50) NOT NULL,
  PRIMARY KEY (`ReviewID`),
  KEY `TenantID` (`TenantID`),
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`TenantID`) REFERENCES `tenant` (`TenantID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rooms` (
  `Room_ID` int NOT NULL,
  `Property_ID` int DEFAULT NULL,
  `Size` varchar(50) DEFAULT NULL,
  `Floor_No` int DEFAULT NULL,
  PRIMARY KEY (`Room_ID`),
  UNIQUE KEY `Property_ID` (`Property_ID`),
  CONSTRAINT `fk_rooms_property` FOREIGN KEY (`Property_ID`) REFERENCES `property` (`Property_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rooms`
--

LOCK TABLES `rooms` WRITE;
/*!40000 ALTER TABLE `rooms` DISABLE KEYS */;
/*!40000 ALTER TABLE `rooms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `surveyor`
--

DROP TABLE IF EXISTS `surveyor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `surveyor` (
  `Surveyor_ID` int NOT NULL,
  `Email` varchar(100) NOT NULL,
  `First_Name` varchar(50) NOT NULL,
  `Middle_Name` varchar(50) DEFAULT NULL,
  `Last_Name` varchar(50) NOT NULL,
  `Date_Of_Birth` date NOT NULL,
  `Salary` int NOT NULL,
  `App_Version` varchar(20) NOT NULL,
  PRIMARY KEY (`Surveyor_ID`),
  UNIQUE KEY `Email` (`Email`),
  KEY `fk_surveyor_app` (`App_Version`),
  CONSTRAINT `fk_surveyor_app` FOREIGN KEY (`App_Version`) REFERENCES `rentalmanagementapp` (`App_Version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `surveyor`
--

LOCK TABLES `surveyor` WRITE;
/*!40000 ALTER TABLE `surveyor` DISABLE KEYS */;
INSERT INTO `surveyor` VALUES (201,'neha.patel@gmail.com','Neha','Rudra','Patel','1985-07-10',100000,'v1.0'),(202,'arjun.mehta@gmail.com','Arjun','Ravi','Mehta','1982-11-23',120000,'v1.0'),(204,'karan.desai@gmail.com','Karan','Vivek','Desai','1988-01-30',110000,'v3.1'),(205,'meena.iyer@gmail.com','Meena','Anil','Iyer','1992-09-05',105000,'v2.0'),(206,'rohit.singh@gmail.com','Rohit','Kumar','Singh','1984-06-15',115000,'v1.0'),(207,'ananya.kapoor@gmail.com','Ananya','Rajesh','Kapoor','1991-03-27',98000,'v1.0'),(208,'vikram.menon@gmail.com','Vikram','Suresh','Menon','1987-12-09',125000,'v2.0'),(209,'sneha.nair@gmail.com','Sneha','Prakash','Nair','1993-08-21',102000,'v2.0'),(210,'dev.chopra@gmail.com','Dev','Amit','Chopra','1989-02-14',112000,'v3.1'),(212,'aman.joshi@gmail.com','Aman','Suresh','Joshi','1986-10-09',118000,'v3.0'),(213,'tanya.kohli@gmail.com','Tanya','Ramesh','Kohli','1990-11-11',99000,'v3.0'),(214,'rahul.sharma@gmail.com','Rahul','Pratap','Sharma','1991-02-12',50000,'v1.0'),(215,'priya.verma@gmail.com','Priya','Mehul','Verma','1989-09-25',120000,'v2.0');
/*!40000 ALTER TABLE `surveyor` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `low_salary` BEFORE INSERT ON `surveyor` FOR EACH ROW BEGIN
IF NEW.Salary<10000 THEN SET NEW.Salary=50000;
END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `surveyor_mobile`
--

DROP TABLE IF EXISTS `surveyor_mobile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `surveyor_mobile` (
  `Surveyor_ID` int NOT NULL,
  `Mobile_No` varchar(15) NOT NULL,
  PRIMARY KEY (`Surveyor_ID`,`Mobile_No`),
  CONSTRAINT `fk_surveyor_mobile` FOREIGN KEY (`Surveyor_ID`) REFERENCES `surveyor` (`Surveyor_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `surveyor_mobile`
--

LOCK TABLES `surveyor_mobile` WRITE;
/*!40000 ALTER TABLE `surveyor_mobile` DISABLE KEYS */;
/*!40000 ALTER TABLE `surveyor_mobile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tenant`
--

DROP TABLE IF EXISTS `tenant`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tenant` (
  `TenantID` int NOT NULL,
  `First_Name` varchar(50) NOT NULL,
  `Middle_Name` varchar(50) DEFAULT NULL,
  `Last_Name` varchar(50) NOT NULL,
  `DOB` varchar(20) NOT NULL,
  `Email` varchar(50) NOT NULL,
  `Aadhar` int NOT NULL,
  `Rating` decimal(3,2) DEFAULT NULL,
  `App_Version` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`TenantID`),
  UNIQUE KEY `Email` (`Email`),
  UNIQUE KEY `Aadhar` (`Aadhar`),
  KEY `fk_tenant_app` (`App_Version`),
  CONSTRAINT `fk_tenant_app` FOREIGN KEY (`App_Version`) REFERENCES `rentalmanagementapp` (`App_Version`),
  CONSTRAINT `tenant_chk_1` CHECK (((`Rating` >= 0) and (`Rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tenant`
--

LOCK TABLES `tenant` WRITE;
/*!40000 ALTER TABLE `tenant` DISABLE KEYS */;
INSERT INTO `tenant` VALUES (103,'Neha',NULL,'Sharma','1998-07-21','neha.sharma@example.com',123456789,4.50,'v3.1'),(104,'a','b','c','1992-06-19','a.c@example.com',1221232,3.50,'v1.0');
/*!40000 ALTER TABLE `tenant` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tenant_mobile`
--

DROP TABLE IF EXISTS `tenant_mobile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tenant_mobile` (
  `TenantID` int DEFAULT NULL,
  `Mobile_No` varchar(15) NOT NULL,
  KEY `TenantID` (`TenantID`),
  CONSTRAINT `tenant_mobile_ibfk_1` FOREIGN KEY (`TenantID`) REFERENCES `tenant` (`TenantID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tenant_mobile`
--

LOCK TABLES `tenant_mobile` WRITE;
/*!40000 ALTER TABLE `tenant_mobile` DISABLE KEYS */;
INSERT INTO `tenant_mobile` VALUES (104,'9824120781');
/*!40000 ALTER TABLE `tenant_mobile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `titledeed`
--

DROP TABLE IF EXISTS `titledeed`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `titledeed` (
  `Deed_Number` int NOT NULL,
  `Registration_Date` date NOT NULL,
  `Property_Type` varchar(100) NOT NULL,
  `Landlord_ID` int NOT NULL,
  PRIMARY KEY (`Deed_Number`),
  KEY `fk_titledeed_landlord` (`Landlord_ID`),
  CONSTRAINT `fk_titledeed_landlord` FOREIGN KEY (`Landlord_ID`) REFERENCES `landlord` (`Landlord_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `titledeed`
--

LOCK TABLES `titledeed` WRITE;
/*!40000 ALTER TABLE `titledeed` DISABLE KEYS */;
INSERT INTO `titledeed` VALUES (301,'2023-03-15','Residential',1),(302,'2023-05-20','Commercial',2),(303,'2023-06-10','Residential',3),(304,'2023-07-15','Residential',4),(305,'2023-08-18','Commercial',5),(306,'2023-09-25','Residential',6),(307,'2023-10-12','Commercial',7),(308,'2023-11-05','Residential',8),(309,'2023-11-22','Commercial',9),(310,'2023-12-01','Residential',10);
/*!40000 ALTER TABLE `titledeed` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-24  7:27:14
