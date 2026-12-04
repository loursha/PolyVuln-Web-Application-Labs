SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS wayfare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wayfare;
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(24) NOT NULL UNIQUE,
  full_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(72) NOT NULL,
  role ENUM('rider','staff','admin') NOT NULL DEFAULT 'rider',
  avatar MEDIUMTEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('admin','Rajesh Kumar','rajesh.admin@wayfare.in','9840011001','$2b$10$8YACfLtBVjaB9W85V5gT2OeVBOa7fvb.TLXsV3I6RnItTb7.C0afa','admin');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('ops.dispatch','Meena Sundaram','meena.dispatch@wayfare.in','9840011002','$2b$10$C8x92UUyjxVEVv6HL.awCuAT3iSId.Tx2jL7fO7OV2hBp.0eB57ni','staff');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('priya.rider','Priya Natarajan','priya.n@gmail.com','9790123456','$2b$10$ZpIWf0dO4I3Er0oZKtMupOa7BhiW/6kV3V8DcC/pkSv1sySILNxr6','rider');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('rahul.rider','Rahul Iyer','rahul.iyer@outlook.com','9003344556','$2b$10$J45ePe76H/tpr6h2VeTmLOrSletnrDlx0BD5mtlR39kFyuteu.Qpu','rider');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('ananya.rider','Ananya Das','ananya.das@yahoo.in','9830055667','$2b$10$BTUdiG8376jQOkDueHs4SuxeadqZKiczIJ2Q.r4CI/6UjYTQljsAe','rider');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('vikram.rider','Vikram Shetty','vikram.s@gmail.com','9845066778','$2b$10$9NeUqNKIsXsFEXCXTsihQuJYlUd2NAe9O6CyO.vpR74cQ551bbcwS','rider');
INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('sneha.rider','Sneha Pillai','sneha.p@gmail.com','9566099001','$2b$10$fOyH3sw3pSz282lw2GwA5OqKFGl4p18Ox7vjswSfgjIeLdTgleCWa','rider');
CREATE TABLE drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  vehicle VARCHAR(80) NOT NULL,
  plate VARCHAR(20) NOT NULL,
  rating DECIMAL(2,1) DEFAULT 4.5,
  status ENUM('available','on_trip','offline') DEFAULT 'available',
  photo VARCHAR(100),
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Suresh M','9841100201','Maruti Swift Dzire','TN 09 AB 1234',4.7,'suresh.jpg');
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Karthik R','9841100202','Hyundai Grand i10','TN 22 CD 5678',4.5,'karthik.jpg');
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Murugan P','9841100203','Toyota Innova','TN 09 EF 9012',4.8,'murugan.jpg');
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Dinesh K','9841100204','Mahindra XUV300','TN 10 GH 3456',4.3,'dinesh.jpg');
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Arun S','9841100205','Bajaj Auto Rickshaw','TN 09 IJ 7890',4.6,'arun.jpg');
INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('Ravi T','9841100206','Maruti Ertiga','TN 22 KL 2345',4.4,'ravi.jpg');
CREATE TABLE rides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  driver_id INT,
  category ENUM('auto','mini','sedan','suv') NOT NULL,
  pickup_name VARCHAR(120) NOT NULL,
  drop_name VARCHAR(120) NOT NULL,
  distance_km DECIMAL(5,1) NOT NULL,
  fare DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cash','upi','card','wallet') NOT NULL,
  promo_code VARCHAR(30),
  otp VARCHAR(6),
  status ENUM('confirmed','on_trip','completed','cancelled') DEFAULT 'confirmed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
);
CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE promo_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL,
  description VARCHAR(200),
  percent_off INT NOT NULL,
  max_off INT NOT NULL,
  active TINYINT(1) DEFAULT 1,
  expires_at DATETIME
);
INSERT INTO promo_codes (code,description,percent_off,max_off,active,expires_at) VALUES ('WELCOME50','50% off your first ride',50,100,1,'2027-12-31'),('CHENNAI20','20% off rides in Chennai',20,80,1,'2027-06-30'),('FLAT30','Flat 30% off on sedans',30,120,0,'2026-01-01');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,4,'suv','Express Avenue Mall','Porur Junction',15.4,281,0,281,'cash','completed','2026-06-02 11:24:00','2026-06-02 12:24:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,5,'sedan','Marina Beach Lighthouse','Besant Nagar Beach',4.9,124,0,124,'wallet','cancelled','2026-06-23 14:24:00',NULL);
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,1,'suv','IIT Madras Main Gate','Porur Junction',5.1,127,0,127,'card','completed','2026-06-02 12:35:00','2026-06-02 13:35:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (6,2,'sedan','Chennai International Airport','Egmore Railway Station',13.0,245,0,245,'card','completed','2026-06-24 18:21:00','2026-06-24 19:21:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,3,'suv','Chennai Central Railway Station','Guindy National Park',8.2,173,0,173,'upi','completed','2026-06-01 10:56:00','2026-06-01 11:56:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (4,2,'sedan','Kapaleeshwarar Temple','Egmore Railway Station',17.5,313,0,313,'card','completed','2026-06-03 12:13:00','2026-06-03 13:13:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,6,'auto','OMR Sholinganallur Junction','Besant Nagar Beach',10.6,209,0,209,'cash','completed','2026-06-04 13:37:00','2026-06-04 14:37:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,3,'mini','Marina Beach Lighthouse','Egmore Railway Station',10.5,208,0,208,'wallet','completed','2026-07-12 18:18:00','2026-07-12 19:18:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (6,4,'suv','Express Avenue Mall','Koyambedu Bus Terminus',10.5,208,0,208,'cash','completed','2026-07-09 15:24:00','2026-07-09 16:24:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,5,'sedan','Chennai International Airport','Guindy National Park',13.5,253,0,253,'cash','completed','2026-07-03 18:43:00','2026-07-03 19:43:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,5,'sedan','OMR Sholinganallur Junction','Koyambedu Bus Terminus',5.3,130,0,130,'cash','completed','2026-07-25 13:45:00','2026-07-25 14:45:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,1,'auto','Tidel Park','Koyambedu Bus Terminus',20.1,352,0,352,'wallet','completed','2026-07-26 16:41:00','2026-07-26 17:41:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,3,'sedan','T. Nagar Pondy Bazaar','Besant Nagar Beach',4.7,121,0,121,'wallet','completed','2026-07-18 11:45:00','2026-07-18 12:45:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (4,5,'suv','T. Nagar Pondy Bazaar','Anna Nagar Tower Park',12.8,242,0,242,'card','completed','2026-07-07 18:56:00','2026-07-07 19:56:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,1,'auto','Chennai Central Railway Station','Koyambedu Bus Terminus',7.3,160,0,160,'upi','completed','2026-08-02 11:27:00','2026-08-02 12:27:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,5,'auto','OMR Sholinganallur Junction','Anna Nagar Tower Park',15.6,284,0,284,'wallet','completed','2026-08-09 13:37:00','2026-08-09 14:37:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,5,'sedan','Express Avenue Mall','Koyambedu Bus Terminus',8.6,179,0,179,'wallet','completed','2026-08-25 13:12:00','2026-08-25 14:12:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,6,'sedan','Tidel Park','Guindy National Park',17.8,317,0,317,'wallet','cancelled','2026-08-02 13:30:00',NULL);
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,3,'sedan','Express Avenue Mall','Guindy National Park',15.1,277,0,277,'cash','completed','2026-08-23 15:25:00','2026-08-23 16:25:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,2,'auto','Chennai Central Railway Station','Porur Junction',4.4,116,0,116,'card','completed','2026-08-04 11:10:00','2026-08-04 12:10:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,6,'sedan','Marina Beach Lighthouse','Koyambedu Bus Terminus',15.4,281,0,281,'card','completed','2026-08-23 16:30:00','2026-08-23 17:30:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,1,'auto','Marina Beach Lighthouse','Egmore Railway Station',6.2,143,0,143,'card','completed','2026-09-11 10:23:00','2026-09-11 11:23:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,5,'auto','Express Avenue Mall','Guindy National Park',10.9,214,0,214,'cash','cancelled','2026-09-19 10:58:00',NULL);
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,5,'mini','Tidel Park','Porur Junction',20.3,355,0,355,'cash','completed','2026-09-15 12:27:00','2026-09-15 13:27:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,4,'auto','T. Nagar Pondy Bazaar','Egmore Railway Station',10.6,209,0,209,'upi','completed','2026-09-13 10:42:00','2026-09-13 11:42:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (6,5,'auto','OMR Sholinganallur Junction','Guindy National Park',16.2,293,0,293,'upi','completed','2026-09-03 19:41:00','2026-09-03 20:41:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,2,'sedan','Phoenix MarketCity','Guindy National Park',17.8,317,0,317,'cash','completed','2026-09-18 20:11:00','2026-09-18 21:11:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,4,'auto','IIT Madras Main Gate','Besant Nagar Beach',14.9,274,0,274,'card','completed','2026-09-16 11:19:00','2026-09-16 12:19:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (6,4,'sedan','Kapaleeshwarar Temple','Porur Junction',19.4,341,0,341,'cash','cancelled','2026-10-26 11:59:00',NULL);
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (3,6,'mini','T. Nagar Pondy Bazaar','Anna Nagar Tower Park',8.4,176,0,176,'wallet','completed','2026-10-09 13:25:00','2026-10-09 14:25:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,2,'auto','Phoenix MarketCity','Besant Nagar Beach',16.1,292,0,292,'wallet','completed','2026-10-06 12:23:00','2026-10-06 13:23:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (4,6,'auto','T. Nagar Pondy Bazaar','Guindy National Park',7.6,164,0,164,'wallet','completed','2026-10-18 13:39:00','2026-10-18 14:39:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,2,'sedan','Chennai Central Railway Station','Porur Junction',13.4,251,0,251,'wallet','completed','2026-10-04 11:51:00','2026-10-04 12:51:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,1,'suv','Marina Beach Lighthouse','Egmore Railway Station',13.8,257,0,257,'upi','completed','2026-10-13 10:56:00','2026-10-13 11:56:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,1,'sedan','Marina Beach Lighthouse','Besant Nagar Beach',16.4,296,0,296,'card','completed','2026-10-21 19:41:00','2026-10-21 20:41:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (7,6,'mini','OMR Sholinganallur Junction','Anna Nagar Tower Park',3.9,109,0,109,'upi','completed','2026-11-11 9:48:00','2026-11-11 10:48:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,6,'suv','Kapaleeshwarar Temple','Guindy National Park',3.3,100,0,100,'wallet','completed','2026-11-22 12:54:00','2026-11-22 13:54:00');
INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (5,3,'mini','Chennai International Airport','Egmore Railway Station',15.9,289,0,289,'card','completed','2026-11-21 19:15:00','2026-11-21 20:15:00');
INSERT INTO feedback (ride_id,user_id,rating,comment) VALUES (1,3,5,'Great ride, very smooth journey.'),(2,4,4,'Driver was punctual. Car could be cleaner.'),(3,5,5,'Excellent service, reached on time.'),(5,3,3,'Took a longer route but polite driver.');
