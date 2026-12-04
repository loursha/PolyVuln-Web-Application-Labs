#!/usr/bin/env node
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const OUT = path.join(__dirname, '..', 'db', 'init.sql');
const q = s => s.replace(/'/g, "''");

const USERS = [
  ['admin@tinysteps.in', 'Lakshmi Venkatesh', '9840011001', 'TinySteps@2024', 'admin'],
  ['teacher.lead@tinysteps.in', 'Revathi Sundaram', '9840011002', 'TeachLead#2024', 'staff'],
  ['deepa.m@gmail.com', 'Deepa Murugan', '9790123456', 'Deepa@Parent1', 'parent'],
  ['karthik.s@gmail.com', 'Karthik Shankar', '9003344556', 'Karthik2024!', 'parent'],
  ['meera.r@yahoo.in', 'Meera Rajan', '9830055667', 'MeeraParent99', 'parent'],
  ['arjun.p@gmail.com', 'Arjun Prakash', '9845066778', 'ArjunDad2024', 'parent'],
  ['nithya.k@gmail.com', 'Nithya Kumar', '9566099001', 'NithyaMom2024', 'parent'],
];

const TEACHERS = [
  ['Priya Devi', 'B.Ed, Montessori certified', 'General', '9841200101', 'priya.jpg'],
  ['Sangeetha R', 'M.A. English, ECCE diploma', 'English & Phonics', '9841200102', 'sangeetha.jpg'],
  ['Kavitha M', 'B.Sc, NTT certified', 'Maths & Science', '9841200103', 'kavitha.jpg'],
  ['Ramya S', 'B.A. Fine Arts', 'Art & Craft', '9841200104', 'ramya.jpg'],
  ['Divya N', 'B.Ed, Child Psychology', 'Nursery Lead', '9841200105', 'divya.jpg'],
];

const CHILDREN = [
  [3, 'Aarav Murugan', '2022-03-15', 'nursery'],
  [3, 'Diya Murugan', '2023-08-22', 'playgroup'],
  [4, 'Vihaan Shankar', '2021-11-10', 'lkg'],
  [5, 'Ananya Rajan', '2022-06-05', 'nursery'],
  [6, 'Kabir Prakash', '2021-01-20', 'ukg'],
  [7, 'Ishaan Kumar', '2022-09-12', 'nursery'],
  [7, 'Myra Kumar', '2024-02-28', 'playgroup'],
];

const lines = [];
lines.push('SET NAMES utf8mb4;');
lines.push('CREATE DATABASE IF NOT EXISTS tinysteps CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
lines.push('USE tinysteps;');

lines.push(`CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(160) NOT NULL UNIQUE,
  full_name VARCHAR(80) NOT NULL, phone VARCHAR(20), password_hash VARCHAR(72) NOT NULL,
  role ENUM('parent','staff','admin') NOT NULL DEFAULT 'parent', avatar MEDIUMTEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

for (const [email, name, phone, pw, role] of USERS) {
  const hash = bcrypt.hashSync(pw, 10);
  lines.push(`INSERT INTO users (email,full_name,phone,password_hash,role) VALUES ('${q(email)}','${q(name)}','${phone}','${hash}','${role}');`);
}

lines.push(`CREATE TABLE children (
  id INT AUTO_INCREMENT PRIMARY KEY, parent_id INT NOT NULL, name VARCHAR(80) NOT NULL,
  dob DATE, program ENUM('playgroup','nursery','lkg','ukg') DEFAULT 'playgroup',
  photo MEDIUMTEXT, blood_group VARCHAR(10), allergies VARCHAR(200),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

for (const [pid, name, dob, prog] of CHILDREN) {
  lines.push(`INSERT INTO children (parent_id,name,dob,program) VALUES (${pid},'${q(name)}','${dob}','${prog}');`);
}

lines.push(`CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL, qualification VARCHAR(120),
  subject VARCHAR(80), phone VARCHAR(20), photo VARCHAR(100),
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

for (const [name, qual, subj, phone, photo] of TEACHERS) {
  lines.push(`INSERT INTO teachers (name,qualification,subject,phone,photo) VALUES ('${q(name)}','${q(qual)}','${q(subj)}','${phone}','${photo}');`);
}

lines.push(`CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY, child_id INT NOT NULL, date DATE NOT NULL,
  status ENUM('present','absent','late') NOT NULL, note VARCHAR(200),
  UNIQUE KEY (child_id, date));`);

// Seed attendance for Oct-Nov 2026
let seed = 42;
const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (let cid = 1; cid <= 7; cid++) {
  for (let m = 10; m <= 11; m++) {
    const days = m === 11 ? 20 : 26;
    for (let d = 1; d <= days; d++) {
      const dow = new Date(2026, m - 1, d).getDay();
      if (dow === 0 || dow === 6) continue;
      const st = rand() < 0.85 ? 'present' : (rand() < 0.5 ? 'absent' : 'late');
      lines.push(`INSERT INTO attendance (child_id,date,status) VALUES (${cid},'2026-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}','${st}');`);
    }
  }
}

lines.push(`CREATE TABLE daily_reports (
  id INT AUTO_INCREMENT PRIMARY KEY, child_id INT NOT NULL, teacher_id INT,
  date DATE NOT NULL, meals VARCHAR(200), nap_minutes INT, activities VARCHAR(300),
  teacher_note TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

for (let cid = 1; cid <= 7; cid++) {
  for (let w = 0; w < 4; w++) {
    const d = 5 + w * 7;
    const tid = 1 + (cid % 5);
    const meals = ['Breakfast: idli, Lunch: rice & sambar, Snack: fruit', 'Breakfast: upma, Lunch: chapati & dal, Snack: biscuits', 'Breakfast: dosa, Lunch: curd rice, Snack: banana'][w % 3];
    const nap = 60 + Math.floor(rand() * 60);
    const acts = ['Free play, rhymes, story time', 'Sand play, colouring, circle time', 'Block building, phonics, outdoor play', 'Art & craft, music, water play'][w % 4];
    const note = ['Had a wonderful day! Very active during circle time.', 'A bit tired today but ate well. Enjoyed story time.', 'Great progress with phonics. Played well with friends.', 'Loved the art activity. Napped well after lunch.'][w % 4];
    lines.push(`INSERT INTO daily_reports (child_id,teacher_id,date,meals,nap_minutes,activities,teacher_note) VALUES (${cid},${tid},'2026-11-${String(d).padStart(2,'0')}','${q(meals)}',${nap},'${q(acts)}','${q(note)}');`);
  }
}

lines.push(`CREATE TABLE report_comments (
  id INT AUTO_INCREMENT PRIMARY KEY, report_id INT NOT NULL, user_id INT NOT NULL,
  comment TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

lines.push("INSERT INTO report_comments (report_id,user_id,comment) VALUES (1,3,'Thank you for the update! She loved the rhymes.'),(2,4,'Glad he ate well. Can you try more vegetables?'),(3,5,'Ananya talks about story time at home too!');");

lines.push(`CREATE TABLE fees (
  id INT AUTO_INCREMENT PRIMARY KEY, child_id INT NOT NULL, term VARCHAR(30) NOT NULL,
  amount DECIMAL(10,2) NOT NULL, status ENUM('paid','pending','overdue') DEFAULT 'pending',
  receipt_no VARCHAR(20), due_date DATE, paid_at DATETIME);`);

const terms = ['Term 1 (Jul-Sep)', 'Term 2 (Oct-Dec)', 'Term 3 (Jan-Mar)'];
let rcpt = 1000;
for (let cid = 1; cid <= 7; cid++) {
  for (let t = 0; t < 3; t++) {
    const amt = [8500, 9500, 10500, 11000][CHILDREN[cid-1] ? ['playgroup','nursery','lkg','ukg'].indexOf(CHILDREN[cid-1][3]) : 0];
    const paid = t < 2;
    rcpt++;
    lines.push(`INSERT INTO fees (child_id,term,amount,status,receipt_no,due_date${paid ? ',paid_at' : ''}) VALUES (${cid},'${terms[t]}',${amt},'${paid ? 'paid' : (t === 2 ? 'pending' : 'overdue')}','${paid ? 'TS-REC-' + rcpt : ''}','2026-${String(7 + t * 3).padStart(2,'0')}-01'${paid ? ",'2026-" + String(7 + t * 3).padStart(2,'0') + "-05 10:00:00'" : ''});`);
  }
}

lines.push(`CREATE TABLE enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY, parent_name VARCHAR(80) NOT NULL, email VARCHAR(160),
  phone VARCHAR(20), child_name VARCHAR(80), child_age VARCHAR(20), message TEXT,
  status ENUM('new','contacted','enrolled','closed') DEFAULT 'new',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);

const enqs = [
  ['Ravi Kumar', 'ravi.k@gmail.com', '9876543210', 'Advika', '2 years', 'Looking for a playgroup starting January.', 'new'],
  ['Sunita Reddy', 'sunita.r@outlook.com', '9876543211', 'Aryan', '3 years', 'Interested in nursery. Do you have a Montessori approach?', 'contacted'],
  ['Farah Sheikh', 'farah.s@gmail.com', '9876543212', 'Zara', '4 years', 'We are relocating to Chennai. Need LKG admission.', 'enrolled'],
];
for (const [n,e,p,cn,ca,msg,st] of enqs) {
  lines.push(`INSERT INTO enquiries (parent_name,email,phone,child_name,child_age,message,status) VALUES ('${q(n)}','${e}','${p}','${cn}','${ca}','${q(msg)}','${st}');`);
}

fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`Seed: ${lines.length} statements -> ${OUT}`);
