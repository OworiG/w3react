A **UCU Campus Lost and Found APP** is basically a web app (your React frontend + backend) that helps students and staff **report lost items, report found items, and automatically match them** so things get returned quickly instead of being lost forever.

Let’s walk through the project like a real user and admin would experience it 👇

---

# 🧠 What This System Does (Big Picture)

* Users post **lost items** (e.g., “Lost black wallet near library”)
* Users post **found items** (e.g., “Found wallet near library”)
* System tries to **match lost & found items**
* Users can **claim items**
* Admin verifies everything to prevent misuse

---

# 👤 USER FLOW (Student / Staff)

## 🔐 1. Authentication Pages

### 👉 Register Page

* New users create account:

  * Name
  * Email
  * Password
* Stored in database

### 👉 Login Page

* User logs in
* Gets access to dashboard

---

## 🏠 2. Dashboard

After login, user sees:

* Summary:

  * Total items reported
  * Matches found
  * Claims status
* Quick buttons:

  * Report Lost Item
  * Report Found Item
  * View Matches

👉 Think of it as the **control center**

---

## 📢 3. Report Lost Item Form

User fills:

* Item name (e.g., Laptop, Wallet)
* Description
* Location lost
* Date
* Upload image (optional)

👉 Stored as **“Lost Item”**

---

## 📦 4. Report Found Item Form

User fills:

* Item name
* Description
* Location found
* Date
* Upload image

👉 Stored as **“Found Item”**

---

## 📋 5. View Items List

User can browse:

* All lost items
* All found items

Features:

* Search
* Filter (location, category, date)

👉 Helps users manually check items

---

## 🤖 6. View Match Suggestions

System automatically shows:

* “Possible matches” between lost & found items

Example:

* Lost: Black wallet near canteen
* Found: Black wallet near canteen

👉 Matching logic can be:

* Text similarity
* Location match
* Date proximity

---

## 🧾 7. Claim Item Page

If user finds a match:

* Click “Claim”
* Provide proof:

  * Description details
  * Unique identifiers

👉 Claim is sent to admin for approval

---

## 💬 8. Chat Page

Once claim is initiated:

* User can chat with:

  * Finder OR Admin

Purpose:

* Confirm details
* Arrange return

---

# 🛠️ ADMIN FLOW

Admin controls the system and ensures everything is legit.

---

## 🏢 1. Admin Dashboard

Shows:

* Total users
* Total lost items
* Total found items
* Pending claims

👉 Overview of system activity

---

## 🔍 2. Verify Items Page

Admin checks:

* Newly submitted items
* Ensures no fake or spam posts

Actions:

* Approve item
* Reject item

---

## ✅ 3. Approve Claims Page

Admin reviews claims:

* Compare:

  * Lost item details
  * Found item details
  * User proof

Actions:

* Approve claim → item returned
* Reject claim → not valid

---

## 👥 4. Manage Users Page

Admin can:

* View all users
* Block suspicious users
* Delete accounts

---

## 📊 5. Analytics Page

Admin sees insights:

* Most lost items type
* Common locations
* Recovery rate

👉 Helps improve campus security

---

# 🔄 COMPLETE FLOW (Simple Story)

1. Student loses phone → reports it
2. Another student finds phone → reports it
3. System suggests match
4. Owner sends claim
5. Admin verifies
6. Chat happens
7. Item returned 🎉

---

# ⚙️ TECH STRUCTURE (How It Connects)

### Frontend (React)

* Pages you listed
* UI + forms + user interaction

### Backend (Node.js/Express.)

* Handles:

  * Authentication
  * Database
  * Matching logic
  * Claims

### Database Setup (MySQL) - password on moodle

* Stores:

  * Users
  * Items
  * Claims

Schema 
**backticks can be replaced with quotes if u desire**

-- 1. Create and select the database
CREATE DATABASE IF NOT EXISTS `ucu_lost_and_found` 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_0900_ai_ci;

USE `ucu_lost_and_found`;

-- 2. Create the `users` table first (parent table)
DROP TABLE IF EXISTS `items`;
DROP TABLE IF EXISTS `users`;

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
  UNIQUE KEY `uk_user_code` (`user_code`),
  UNIQUE KEY `uk_identifier` (`identifier`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Create the `items` table with foreign keys (child table)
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
  PRIMARY KEY (`id`),
  KEY `idx_reported_by` (`reported_by`),
  KEY `idx_claimed_by` (`claimed_by`),
  CONSTRAINT `fk_items_reported_by` 
    FOREIGN KEY (`reported_by`) REFERENCES `users` (`identifier`) 
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_items_claimed_by` 
    FOREIGN KEY (`claimed_by`) REFERENCES `users` (`identifier`) 
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


---

# 💡 Why This Project Is Smart

* Saves time vs manual lost & found
* Reduces theft/fraud
* Scalable for big campuses

---

If you want, I can next:

* Design **React folder structure**
* Give **UI layout for each page**
* Or show **database schema + API routes**

Just call us 👍

***installation***

***system requirements:***

windows 10+
minimum i3 processor
Vscode software

A. Extract Folder and open in VSCODE and initialize following library dependencies
(internet connection needed)

1. npm init -y		initializes react js
2. npm install express	initializes express library
3. npm install MySQL	//helps us interface with MySQL server
4. npm install dotenv	//helps us store db configs and pwds even from git
5. npm install nodemon --save-dev	//autoupdates our saves
6. npm install cors	//for making calls from frontend to backend



========================================Android App========================
*run in vscode +internetconnection*

npm install @capacitor/core
npm install -D @capacitor/cli
====================== Startup instructions===================
navigate into the directory(consider the directory structure attached)

1. npm rund dev ----initiate react 
2. node server.js ----initiate the server services

must run this every after edits for the mobile app to update configs
1. npm run build
2. npx cap sync
3. npx cap open android ***You must have Android OS installed in you computer


