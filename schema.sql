-- ============================================================
-- RailReserve - Railway Reservation Management System
-- Database Schema for: Next.js + TypeScript / Node.js + MySQL + Razorpay
-- Fresh Installation Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS `railway_reservation`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `railway_reservation`;

-- ------------------------------------------------------------
-- Drop existing tables in reverse dependency order (Clean install)
-- ------------------------------------------------------------
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `payment_webhook_events`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `passengers`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `trains`;
DROP TABLE IF EXISTS `stations`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- 1. USERS
-- ------------------------------------------------------------
CREATE TABLE `users` (
    `user_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL COMMENT 'Bcrypt or Argon2 hash',
    `phone` VARCHAR(15) DEFAULT NULL,
    `role` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`),
    UNIQUE KEY `uq_users_email` (`email`),
    KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. STATIONS
-- ------------------------------------------------------------
CREATE TABLE `stations` (
    `station_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `station_name` VARCHAR(100) NOT NULL,
    `station_code` VARCHAR(10) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    PRIMARY KEY (`station_id`),
    UNIQUE KEY `uq_stations_code` (`station_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. TRAINS
-- ------------------------------------------------------------
CREATE TABLE `trains` (
    `train_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `train_number` VARCHAR(10) NOT NULL,
    `train_name` VARCHAR(100) NOT NULL,
    `source_station_id` INT UNSIGNED NOT NULL,
    `destination_station_id` INT UNSIGNED NOT NULL,
    `departure_time` TIME NOT NULL,
    `arrival_time` TIME NOT NULL,
    `total_seats` INT UNSIGNED NOT NULL,
    `fare` DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (`train_id`),
    UNIQUE KEY `uq_trains_number` (`train_number`),
    KEY `idx_trains_route` (`source_station_id`, `destination_station_id`),
    CONSTRAINT `chk_trains_total_seats` CHECK (`total_seats` > 0),
    CONSTRAINT `chk_trains_fare` CHECK (`fare` >= 0),
    CONSTRAINT `chk_trains_different_stations`
        CHECK (`source_station_id` <> `destination_station_id`),
    CONSTRAINT `fk_trains_source_station`
        FOREIGN KEY (`source_station_id`)
        REFERENCES `stations` (`station_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT `fk_trains_destination_station`
        FOREIGN KEY (`destination_station_id`)
        REFERENCES `stations` (`station_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. BOOKINGS
-- ------------------------------------------------------------
CREATE TABLE `bookings` (
    `booking_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `pnr` VARCHAR(15) NOT NULL,
    `user_id` INT UNSIGNED NOT NULL,
    `train_id` INT UNSIGNED NOT NULL,
    `journey_date` DATE NOT NULL,
    `booking_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `fare_per_passenger` DECIMAL(10,2) NOT NULL,
    `booking_status` ENUM(
        'PENDING_PAYMENT',
        'CONFIRMED',
        'PAYMENT_FAILED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'PENDING_PAYMENT',
    `pending_expires_at` DATETIME DEFAULT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`booking_id`),
    UNIQUE KEY `uq_bookings_pnr` (`pnr`),
    KEY `idx_bookings_user` (`user_id`),
    KEY `idx_bookings_train_date_status`
        (`train_id`, `journey_date`, `booking_status`),
    KEY `idx_bookings_pending_expiry`
        (`booking_status`, `pending_expires_at`),
    CONSTRAINT `chk_bookings_fare_per_passenger`
        CHECK (`fare_per_passenger` >= 0),
    CONSTRAINT `fk_bookings_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT `fk_bookings_train`
        FOREIGN KEY (`train_id`) REFERENCES `trains` (`train_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. PASSENGERS
-- ------------------------------------------------------------
CREATE TABLE `passengers` (
    `passenger_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `booking_id` INT UNSIGNED NOT NULL,
    `passenger_name` VARCHAR(100) NOT NULL,
    `age` INT UNSIGNED NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    PRIMARY KEY (`passenger_id`),
    KEY `idx_passengers_booking` (`booking_id`),
    CONSTRAINT `chk_passengers_age` CHECK (`age` >= 0),
    CONSTRAINT `fk_passengers_booking`
        FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. PAYMENTS
-- ------------------------------------------------------------
CREATE TABLE `payments` (
    `payment_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `booking_id` INT UNSIGNED NOT NULL,
    `provider` ENUM('RAZORPAY') NOT NULL DEFAULT 'RAZORPAY',
    `provider_order_id` VARCHAR(100) NOT NULL,
    `provider_payment_id` VARCHAR(100) DEFAULT NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `currency` CHAR(3) NOT NULL DEFAULT 'INR',
    `payment_status` ENUM(
        'CREATED',
        'PENDING',
        'SUCCESS',
        'FAILED'
    ) NOT NULL DEFAULT 'CREATED',
    `payment_method` VARCHAR(50) DEFAULT NULL,
    `failure_reason` VARCHAR(500) DEFAULT NULL,
    `paid_at` DATETIME DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`payment_id`),
    UNIQUE KEY `uq_payments_provider_order` (`provider`, `provider_order_id`),
    UNIQUE KEY `uq_payments_provider_payment` (`provider`, `provider_payment_id`),
    KEY `idx_payments_booking` (`booking_id`),
    KEY `idx_payments_status_created` (`payment_status`, `created_at`),
    CONSTRAINT `chk_payments_amount` CHECK (`amount` >= 0),
    CONSTRAINT `fk_payments_booking`
        FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. PAYMENT WEBHOOK EVENTS (Idempotency log)
-- ------------------------------------------------------------
CREATE TABLE `payment_webhook_events` (
    `webhook_event_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `provider` ENUM('RAZORPAY') NOT NULL DEFAULT 'RAZORPAY',
    `provider_event_id` VARCHAR(150) NOT NULL,
    `event_type` VARCHAR(100) NOT NULL,
    `processing_status` ENUM('RECEIVED', 'PROCESSED', 'FAILED')
        NOT NULL DEFAULT 'RECEIVED',
    `received_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `processed_at` DATETIME DEFAULT NULL,
    PRIMARY KEY (`webhook_event_id`),
    UNIQUE KEY `uq_webhook_provider_event`
        (`provider`, `provider_event_id`),
    KEY `idx_webhook_processing_status` (`processing_status`, `received_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- SAMPLE DATA: STATIONS
-- ------------------------------------------------------------
INSERT INTO `stations` (`station_id`, `station_name`, `station_code`, `city`) VALUES
(1, 'New Delhi Railway Station', 'NDLS', 'New Delhi'),
(2, 'Mumbai Central', 'MMCT', 'Mumbai'),
(3, 'Howrah Junction', 'HWH', 'Kolkata'),
(4, 'Chennai Central', 'MAS', 'Chennai'),
(5, 'KSR Bengaluru City', 'SBC', 'Bengaluru'),
(6, 'Jaipur Junction', 'JP', 'Jaipur'),
(7, 'Agra Cantt', 'AGC', 'Agra'),
(8, 'Varanasi Junction', 'VNS', 'Varanasi'),
(9, 'Ahmedabad Junction', 'ADI', 'Ahmedabad'),
(10, 'Hyderabad Deccan', 'HYB', 'Hyderabad'),
(11, 'Madgaon Junction', 'MAO', 'Goa')
ON DUPLICATE KEY UPDATE
    `station_name` = VALUES(`station_name`),
    `city` = VALUES(`city`);

-- ------------------------------------------------------------
-- SAMPLE DATA: TRAINS
-- ------------------------------------------------------------
INSERT INTO `trains` (
    `train_id`, `train_number`, `train_name`,
    `source_station_id`, `destination_station_id`,
    `departure_time`, `arrival_time`, `total_seats`, `fare`
) VALUES
(1, '12952', 'Mumbai Rajdhani Express', 2, 1, '17:00:00', '08:35:00', 60, 1850.00),
(2, '12951', 'New Delhi Rajdhani Express', 1, 2, '16:55:00', '08:30:00', 60, 1850.00),
(3, '12841', 'Coromandel Express', 3, 4, '15:20:00', '17:00:00', 72, 820.00),
(4, '12842', 'Chennai Mail', 4, 3, '19:00:00', '23:45:00', 72, 820.00),
(5, '12658', 'Bengaluru Express', 4, 5, '23:20:00', '04:15:00', 80, 450.00),
(6, '12015', 'Ajmer Shatabdi Express', 1, 6, '06:10:00', '10:40:00', 75, 680.00),
(7, '12016', 'New Delhi Shatabdi Express', 6, 1, '17:50:00', '22:20:00', 75, 680.00),
(8, '22436', 'Vande Bharat Express', 1, 8, '06:00:00', '14:00:00', 80, 1750.00),
(9, '22435', 'New Delhi Vande Bharat Express', 8, 1, '15:00:00', '23:00:00', 80, 1750.00),
(10, '12009', 'Shatabdi Express', 2, 9, '06:20:00', '12:45:00', 75, 920.00),
(11, '12010', 'Mumbai Shatabdi Express', 9, 2, '15:10:00', '21:45:00', 75, 920.00),
(12, '12051', 'Jan Shatabdi Express', 2, 11, '05:25:00', '14:10:00', 70, 780.00),
(13, '12785', 'Kacheguda Express', 10, 5, '19:05:00', '06:25:00', 75, 550.00),
(14, '12657', 'Chennai Mail Express', 5, 4, '22:40:00', '04:30:00', 80, 450.00),
(15, '12002', 'Bhopal Shatabdi Express', 1, 7, '06:00:00', '07:50:00', 90, 370.00)
ON DUPLICATE KEY UPDATE
    `train_name` = VALUES(`train_name`);

-- ------------------------------------------------------------
-- DEFAULT USERS (Bcrypt-hashed passwords for development/testing)
-- Admin: admin@railway.com / admin123
-- User:  user@railway.com  / user123
-- ------------------------------------------------------------
INSERT INTO `users` (`user_id`, `full_name`, `email`, `password`, `phone`, `role`) VALUES
(1, 'System Administrator', 'admin@railway.com', '$2y$10$A2PCDuqGcyLXZ2j4bQUy..g91/4Pnt8mcjefhMUM8DLSRQIDoEwgG', '9876543210', 'ADMIN'),
(2, 'Test Student User', 'user@railway.com', '$2y$10$BdhAZ/wVf93.5SQ.ZwO0f.MwgM1b/R4BKqqf0Q1oOKKE2212Vmp/2', '9123456780', 'USER')
ON DUPLICATE KEY UPDATE
    `full_name` = VALUES(`full_name`),
    `role` = VALUES(`role`);
