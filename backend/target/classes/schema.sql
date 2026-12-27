-- ============================================================
-- FitTrack – Gym Management & Fitness Center Management System
-- Complete MySQL Database Schema (PowerFit Fitness Center)
-- ============================================================

CREATE DATABASE IF NOT EXISTS fittrack_db;
USE fittrack_db;

-- 1. Users (Authentication & Roles)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'TRAINER', 'MEMBER', 'RECEPTIONIST') NOT NULL,
    reference_id BIGINT NULL COMMENT 'Links to trainer_id or member_id when applicable',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    profile_photo LONGTEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Members
CREATE TABLE IF NOT EXISTS members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    date_of_birth DATE NULL,
    address VARCHAR(255) NULL,
    joining_date DATE NOT NULL,
    height DOUBLE NULL COMMENT 'Height in cm',
    weight DOUBLE NULL COMMENT 'Weight in kg',
    emergency_contact VARCHAR(15) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Trainers
CREATE TABLE IF NOT EXISTS trainers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL,
    specialization VARCHAR(80) NOT NULL,
    experience INT NOT NULL DEFAULT 0,
    salary DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    joining_date DATE NOT NULL,
    availability VARCHAR(100) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Membership Plans
CREATE TABLE IF NOT EXISTS membership_plans (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(80) NOT NULL UNIQUE,
    duration_days INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
);

-- 5. Memberships (Subscriptions)
CREATE TABLE IF NOT EXISTS memberships (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    member_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT fk_membership_member FOREIGN KEY (member_id) REFERENCES members(id),
    CONSTRAINT fk_membership_plan FOREIGN KEY (plan_id) REFERENCES membership_plans(id)
);

-- 6. Trainer Assignments
CREATE TABLE IF NOT EXISTS trainer_assignments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    member_id BIGINT NOT NULL,
    trainer_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT fk_assign_member FOREIGN KEY (member_id) REFERENCES members(id),
    CONSTRAINT fk_assign_trainer FOREIGN KEY (trainer_id) REFERENCES trainers(id)
);

-- 7. Attendance
CREATE TABLE IF NOT EXISTS attendance (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    member_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    check_in TIME NOT NULL,
    check_out TIME NULL,
    correction_note VARCHAR(255) NULL COMMENT 'Audit trail for receptionist corrections',
    CONSTRAINT fk_attendance_member FOREIGN KEY (member_id) REFERENCES members(id),
    INDEX idx_attendance_date (attendance_date),
    INDEX idx_attendance_member_date (member_id, attendance_date)
);

-- 8. Payments (Financial History - never hard-deleted)
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    member_id BIGINT NOT NULL,
    membership_id BIGINT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    paid_amount DECIMAL(10, 2) NOT NULL,
    balance_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_date DATE NOT NULL,
    payment_method ENUM('Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer') NOT NULL,
    transaction_reference VARCHAR(100) NULL,
    payment_status ENUM('PAID', 'PARTIAL', 'PENDING', 'REFUNDED', 'CANCELLED') NOT NULL DEFAULT 'PAID',
    CONSTRAINT fk_payment_member FOREIGN KEY (member_id) REFERENCES members(id),
    CONSTRAINT fk_payment_membership FOREIGN KEY (membership_id) REFERENCES memberships(id),
    INDEX idx_payment_date (payment_date)
);

-- 9. Workout Plans
CREATE TABLE IF NOT EXISTS workout_plans (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    member_id BIGINT NOT NULL,
    trainer_id BIGINT NOT NULL,
    workout_name VARCHAR(120) NOT NULL,
    workout_date DATE NOT NULL,
    instructions VARCHAR(500) NULL,
    CONSTRAINT fk_workout_member FOREIGN KEY (member_id) REFERENCES members(id),
    CONSTRAINT fk_workout_trainer FOREIGN KEY (trainer_id) REFERENCES trainers(id)
);

-- 10. Workout Exercises
CREATE TABLE IF NOT EXISTS workout_exercises (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    workout_plan_id BIGINT NOT NULL,
    exercise_name VARCHAR(120) NOT NULL,
    sets INT NOT NULL,
    repetitions INT NOT NULL,
    rest_time VARCHAR(40) NOT NULL,
    CONSTRAINT fk_exercise_workout FOREIGN KEY (workout_plan_id) REFERENCES workout_plans(id) ON DELETE CASCADE
);

-- ============================================================
-- Seed Data: PowerFit Fitness Center
-- ============================================================
INSERT INTO membership_plans (name, duration_days, price, description) VALUES
('Monthly', 30, 1000.00, 'Full gym floor & locker access'),
('Quarterly', 90, 2500.00, '3-month plan with 1 fitness assessment'),
('Half-Yearly', 180, 4500.00, '6-month value plan + group classes'),
('Yearly', 365, 8000.00, 'Annual unlimited gym + diet guidance'),
('Premium', 365, 12000.00, 'All-access + priority trainer & steam');

INSERT INTO trainers (name, email, phone, specialization, experience, salary, joining_date, availability, status) VALUES
('Arjun Nair', 'arjun@powerfit.in', '9900112201', 'Weight Training', 6, 42000.00, '2022-03-01', '06:00 AM - 02:00 PM', 'ACTIVE'),
('Kiran Deshmukh', 'kiran@powerfit.in', '9900112202', 'Yoga', 5, 38000.00, '2023-01-15', '06:00 AM - 12:00 PM', 'ACTIVE'),
('Suresh Menon', 'suresh@powerfit.in', '9900112203', 'Cardio', 4, 35000.00, '2023-06-10', '04:00 PM - 10:00 PM', 'ACTIVE'),
('Meera Kapoor', 'meera@powerfit.in', '9900112204', 'CrossFit', 7, 48000.00, '2021-09-01', '07:00 AM - 03:00 PM', 'ACTIVE');

INSERT INTO members (name, email, phone, gender, date_of_birth, address, joining_date, height, weight, emergency_contact, status) VALUES
('Rahul Sharma', 'rahul@gmail.com', '9876543210', 'Male', '1996-05-14', 'Indiranagar, Bengaluru', '2026-12-01', 175.0, 74.0, '9876500001', 'ACTIVE'),
('Priya Verma', 'priya.v@gmail.com', '9876543211', 'Female', '1998-08-22', 'Koramangala, Bengaluru', '2026-11-15', 163.0, 58.0, '9876500002', 'ACTIVE'),
('Ramesh Iyer', 'ramesh.iyer@gmail.com', '9876543212', 'Male', '1992-02-10', 'HSR Layout, Bengaluru', '2026-10-01', 178.0, 82.0, '9876500003', 'ACTIVE'),
('Divya Nair', 'divya.n@gmail.com', '9876543213', 'Female', '1995-11-03', 'Jayanagar, Bengaluru', '2026-09-10', 166.0, 61.0, '9876500004', 'ACTIVE');

INSERT INTO users (name, email, password, role, reference_id, status) VALUES
('Vikram Malhotra', 'admin@powerfit.in', 'fittrack123', 'ADMIN', NULL, 'ACTIVE'),
('Arjun Nair', 'arjun@powerfit.in', 'fittrack123', 'TRAINER', 1, 'ACTIVE'),
('Rahul Sharma', 'rahul@gmail.com', 'fittrack123', 'MEMBER', 1, 'ACTIVE'),
('Sneha Patel', 'reception@powerfit.in', 'fittrack123', 'RECEPTIONIST', NULL, 'ACTIVE');
