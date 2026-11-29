-- ============================================================
-- RailReserve - Railway Reservation Management System
-- Updated database schema for:
-- Next.js + TypeScript / Node.js + Express / MySQL / Razorpay
--
-- IMPORTANT:
-- 1. This is a fresh-install schema. Back up your existing database
--    before importing it. CREATE TABLE IF NOT EXISTS does NOT migrate
--    existing tables or add the new columns/status values.
-- 2. Existing core entities are retained; payments are added.
-- 3. Passwords must be generated with bcrypt/Argon2 in the backend.
--    No plaintext demo credentials are inserted here.
-- 4. Payment amounts are stored as snapshots in payments. The booking
--    total remains passenger_count * fare_per_passenger.
-- ============================================================

CREATE DATABASE IF NOT EXISTS `railway_reservation`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `railway_reservation`;

-- ------------------------------------------------------------
-- 1. USERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `user_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL COMMENT 'Store bcrypt or Argon2 hash only',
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
CREATE TABLE IF NOT EXISTS `stations` (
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
CREATE TABLE IF NOT EXISTS `trains` (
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
--
-- PENDING_PAYMENT: booking created while the customer completes checkout.
-- CONFIRMED: payment has been verified by the backend/webhook.
-- PAYMENT_FAILED: payment attempt failed or pending booking expired.
-- CANCELLED: a previously confirmed booking was cancelled.
--
-- pending_expires_at defines how long a pending booking holds capacity.
-- The backend must expire overdue pending bookings and exclude them from
-- availability calculations.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bookings` (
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
CREATE TABLE IF NOT EXISTS `passengers` (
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
--
-- One booking can have multiple payment attempts (for example, a failed
-- attempt followed by a retry). Each payment row represents one attempt.
-- Store Razorpay identifiers and status, never card/UPI credentials.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `payments` (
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
-- 7. PAYMENT WEBHOOK EVENTS
--
-- Store processed Razorpay webhook event IDs to make webhook handling
-- idempotent. The backend must verify the webhook signature before
-- trusting or processing the event.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `payment_webhook_events` (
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
-- ADMIN ACCOUNT
--
-- No default admin or user is inserted because this schema must not
-- contain plaintext passwords or a guessed hash. Create an admin via
-- a one-time backend seed script that hashes a password with bcrypt
-- (or Argon2), and never expose public admin registration.
-- ------------------------------------------------------------

-- ============================================================
-- IMPLEMENTATION NOTES (enforce in Node.js backend)
--
-- 1. Create booking + passenger rows + payment order record safely.
-- 2. Use a DB transaction and lock the train row (SELECT ... FOR UPDATE)
--    while checking capacity and creating the pending booking.
-- 3. Pending bookings reserve capacity only until pending_expires_at.
--    Count CONFIRMED bookings plus unexpired PENDING_PAYMENT bookings.
-- 4. Create Razorpay orders server-side. Never expose the Razorpay secret.
-- 5. Verify checkout signature server-side. Also verify payment status
--    with Razorpay/webhook before changing booking to CONFIRMED.
-- 6. Process webhooks idempotently using provider_event_id.
-- 7. A failed/expired attempt must not confirm a booking. Permit retries
--    only according to the backend's defined retry policy.
-- 8. Do not trust amount, booking owner, order ID, or payment status
--    supplied only by the browser.
-- 9. Do not store card numbers, CVVs, UPI PINs, or other payment secrets.
-- 10. Cancellation changes booking_status; it does not delete history.
--     Refunds are not included in this project scope.
-- 11. Enforce at application level that a booking has at least one
--     passenger before a payment order is created.
-- ============================================================
