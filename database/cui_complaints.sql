-- Campus Complaint and Maintenance Management System
-- Import this file in phpMyAdmin (XAMPP). It creates the database,
-- its 3 tables, 3 login accounts and 8 sample complaints.
-- WARNING: importing again deletes the old data and starts fresh.

CREATE DATABASE IF NOT EXISTS cui_complaints
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE cui_complaints;

DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  login_id      VARCHAR(30)  NOT NULL,
  full_name     VARCHAR(80)  NOT NULL,
  password_hash CHAR(60)     NOT NULL,
  role          ENUM('student','admin') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_login_id (login_id)
) ENGINE=InnoDB;

CREATE TABLE categories (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(40)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_category_name (name)
) ENGINE=InnoDB;

CREATE TABLE complaints (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id  INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  location    VARCHAR(80)  NOT NULL,
  title       VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  status      ENUM('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_complaint_student  FOREIGN KEY (student_id)  REFERENCES users (id),
  CONSTRAINT fk_complaint_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB;

-- Passwords: admin123 for the administrator, student123 for both students
INSERT INTO users (login_id, full_name, password_hash, role) VALUES
('admin',        'Maintenance Office',  '$2b$10$YGAxZqWloenMu8oc1kOXOOj8ScHpklkluMKtYLNdJoAANVfPNy2vm', 'admin'),
('FA23-BSE-054', 'Saif Sikandar Shah',  '$2b$10$nwBiEzlNGaySr3uwsO0rquEFcOurKqkCFJzYaTe.4qIdNT/SK97kW', 'student'),
('DEMO-STUDENT', 'Demo Student',        '$2b$10$FRULU8RvjaUz4JOg4hAKneehDepk2U0rHhp6y6wMQ0/Q0paA5mpVO', 'student');

INSERT INTO categories (name) VALUES
('Classroom'), ('Laboratory'), ('Furniture'), ('Electricity'), ('Internet');

-- Sample data for the demonstration only
INSERT INTO complaints (student_id, category_id, location, title, description, status, created_at) VALUES
(2, 5, 'CS Block, Lab 2',      'Wi-Fi drops every few minutes',   'The signal is full but the connection drops during lab work and pages stop loading.', 'Pending',     '2026-12-21 09:12:00'),
(3, 4, 'A Block, Room 14',     'Two ceiling fans are not running','The fans on the window side do not start even when the regulator is on full.',        'In Progress', '2026-12-21 10:40:00'),
(2, 3, 'Library, first floor', 'Broken chair near the back wall', 'One leg of the chair is loose and it can fall when someone sits on it.',               'Resolved',    '2026-12-21 13:05:00'),
(3, 2, 'CS Block, Lab 1',      'PC number 18 does not turn on',   'The power light stays off. I tried another socket and the result was the same.',       'In Progress', '2026-12-22 08:55:00'),
(2, 1, 'B Block, Room 6',      'Projector picture is very dim',   'Slides cannot be read from the third row, even after the lights are switched off.',    'Pending',     '2026-12-22 11:20:00'),
(3, 5, 'Boys hostel, ground floor', 'No internet since last night','The router lights are on but no phone or laptop can open any website.',               'Resolved',    '2026-12-22 12:15:00'),
(2, 4, 'CS Block corridor',    'Tube light keeps flickering',     'The light outside the faculty offices flickers all day and makes a buzzing sound.',    'Pending',     '2026-12-23 09:30:00'),
(3, 1, 'A Block, Room 9',      'Whiteboard surface is damaged',   'Old marker lines do not come off, so new writing is hard to read.',                    'Pending',     '2026-12-23 14:45:00');
