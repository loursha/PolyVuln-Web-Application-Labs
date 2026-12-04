#!/usr/bin/env node
// Generates db/init.sql with bcrypt-hashed passwords and seed data.
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const OUT = path.join(__dirname, '..', 'db', 'init.sql');
const q = (s) => s.replace(/'/g, "''");

const USERS = [
  ['admin', 'Rajesh Kumar', 'rajesh.admin@wayfare.in', '9840011001', 'WayFare@2024', 'admin'],
  ['ops.dispatch', 'Meena Sundaram', 'meena.dispatch@wayfare.in', '9840011002', 'Dispatch#2024', 'staff'],
  ['priya.rider', 'Priya Natarajan', 'priya.n@gmail.com', '9790123456', 'Chennai@123', 'rider'],
  ['rahul.rider', 'Rahul Iyer', 'rahul.iyer@outlook.com', '9003344556', 'Ride2024!', 'rider'],
  ['ananya.rider', 'Ananya Das', 'ananya.das@yahoo.in', '9830055667', 'Kolkata@99', 'rider'],
  ['vikram.rider', 'Vikram Shetty', 'vikram.s@gmail.com', '9845066778', 'BengaluruVik', 'rider'],
  ['sneha.rider', 'Sneha Pillai', 'sneha.p@gmail.com', '9566099001', 'MaduraiSneha', 'rider'],
];

const DRIVERS = [
  ['Suresh M', '9841100201', 'Maruti Swift Dzire', 'TN 09 AB 1234', 4.7, 'suresh.jpg'],
  ['Karthik R', '9841100202', 'Hyundai Grand i10', 'TN 22 CD 5678', 4.5, 'karthik.jpg'],
  ['Murugan P', '9841100203', 'Toyota Innova', 'TN 09 EF 9012', 4.8, 'murugan.jpg'],
  ['Dinesh K', '9841100204', 'Mahindra XUV300', 'TN 10 GH 3456', 4.3, 'dinesh.jpg'],
  ['Arun S', '9841100205', 'Bajaj Auto Rickshaw', 'TN 09 IJ 7890', 4.6, 'arun.jpg'],
  ['Ravi T', '9841100206', 'Maruti Ertiga', 'TN 22 KL 2345', 4.4, 'ravi.jpg'],
];

const PICKUPS = [
  'Chennai International Airport', 'Chennai Central Railway Station', 'T. Nagar Pondy Bazaar',
  'Marina Beach Lighthouse', 'Phoenix MarketCity', 'Tidel Park',
  'Express Avenue Mall', 'Kapaleeshwarar Temple', 'OMR Sholinganallur Junction', 'IIT Madras Main Gate',
];
const DROPS = [
  'Anna Nagar Tower Park', 'Besant Nagar Beach', 'Koyambedu Bus Terminus',
  'Egmore Railway Station', 'Porur Junction', 'Guindy National Park',
];
const CATS = ['auto', 'mini', 'sedan', 'suv'];
const PAYMENTS = ['cash', 'upi', 'card', 'wallet'];
const STATUSES = ['completed', 'completed', 'completed', 'completed', 'completed', 'cancelled'];

const lines = [];
lines.push('SET NAMES utf8mb4;');
lines.push('CREATE DATABASE IF NOT EXISTS wayfare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
lines.push('USE wayfare;');

lines.push(`CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(24) NOT NULL UNIQUE,
  full_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(72) NOT NULL,
  role ENUM('rider','staff','admin') NOT NULL DEFAULT 'rider',
  avatar MEDIUMTEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`);

for (const [uname, name, email, phone, pw, role] of USERS) {
  const hash = bcrypt.hashSync(pw, 10);
  lines.push(`INSERT INTO users (username,full_name,email,phone,password_hash,role) VALUES ('${q(uname)}','${q(name)}','${q(email)}','${phone}','${hash}','${role}');`);
}

lines.push(`CREATE TABLE drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  vehicle VARCHAR(80) NOT NULL,
  plate VARCHAR(20) NOT NULL,
  rating DECIMAL(2,1) DEFAULT 4.5,
  status ENUM('available','on_trip','offline') DEFAULT 'available',
  photo VARCHAR(100),
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`);

for (const [name, phone, vehicle, plate, rating, photo] of DRIVERS) {
  lines.push(`INSERT INTO drivers (name,phone,vehicle,plate,rating,photo) VALUES ('${q(name)}','${phone}','${q(vehicle)}','${plate}',${rating},'${photo}');`);
}

lines.push(`CREATE TABLE rides (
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
);`);

lines.push(`CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`);

lines.push(`CREATE TABLE promo_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL,
  description VARCHAR(200),
  percent_off INT NOT NULL,
  max_off INT NOT NULL,
  active TINYINT(1) DEFAULT 1,
  expires_at DATETIME
);`);

lines.push("INSERT INTO promo_codes (code,description,percent_off,max_off,active,expires_at) VALUES ('WELCOME50','50% off your first ride',50,100,1,'2027-12-31'),('CHENNAI20','20% off rides in Chennai',20,80,1,'2027-06-30'),('FLAT30','Flat 30% off on sedans',30,120,0,'2026-01-01');");

// Generate seed rides
let seed = 42;
const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

for (let month = 6; month <= 11; month++) {
  const count = month === 11 ? 3 : 7;
  for (let i = 0; i < count; i++) {
    const uid = 3 + Math.floor(rand() * 5);
    const did = 1 + Math.floor(rand() * 6);
    const cat = CATS[Math.floor(rand() * 4)];
    const p = PICKUPS[Math.floor(rand() * PICKUPS.length)];
    const d = DROPS[Math.floor(rand() * DROPS.length)];
    const km = (3 + rand() * 18).toFixed(1);
    const fare = Math.round(50 + Number(km) * 15);
    const st = STATUSES[Math.floor(rand() * STATUSES.length)];
    const pm = PAYMENTS[Math.floor(rand() * 4)];
    const day = 1 + Math.floor(rand() * 27);
    const hr = 9 + Math.floor(rand() * 12);
    const mn = 10 + Math.floor(rand() * 50);
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const completed = st === 'completed'
      ? `'2026-${mm}-${dd} ${hr + 1}:${mn}:00'`
      : 'NULL';
    lines.push(`INSERT INTO rides (user_id,driver_id,category,pickup_name,drop_name,distance_km,fare,discount,total,payment_method,status,created_at,completed_at) VALUES (${uid},${did},'${cat}','${q(p)}','${q(d)}',${km},${fare},0,${fare},'${pm}','${st}','2026-${mm}-${dd} ${hr}:${mn}:00',${completed});`);
  }
}

// Seed feedback
lines.push("INSERT INTO feedback (ride_id,user_id,rating,comment) VALUES (1,3,5,'Great ride, very smooth journey.'),(2,4,4,'Driver was punctual. Car could be cleaner.'),(3,5,5,'Excellent service, reached on time.'),(5,3,3,'Took a longer route but polite driver.');");

fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`Seed written: ${lines.length} statements -> ${OUT}`);
