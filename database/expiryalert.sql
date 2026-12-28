CREATE DATABASE IF NOT EXISTS expiryalert;
USE expiryalert;

CREATE TABLE IF NOT EXISTS users(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
 password VARCHAR(100) NOT NULL, role VARCHAR(20) NOT NULL, email_alerts BOOLEAN NOT NULL DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS categories(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, default_reminder_days INT NOT NULL,
 icon_name VARCHAR(50), color VARCHAR(10));
CREATE TABLE IF NOT EXISTS documents(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200) NOT NULL, document_number VARCHAR(100),
 category_id BIGINT NOT NULL, issuer VARCHAR(150), issue_date DATE, expiry_date DATE NOT NULL,
 reminder_days INT NOT NULL, notes VARCHAR(1000), renewal BOOLEAN NOT NULL DEFAULT FALSE, owner_id BIGINT NOT NULL,
 FOREIGN KEY(category_id) REFERENCES categories(id), FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS notifications(
 id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id BIGINT NOT NULL, document_id BIGINT NOT NULL,
 title VARCHAR(255) NOT NULL, dedupe_key VARCHAR(100) NOT NULL UNIQUE, is_read BOOLEAN NOT NULL DEFAULT FALSE,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(document_id) REFERENCES documents(id) ON DELETE CASCADE);
INSERT IGNORE INTO categories(name,default_reminder_days,icon_name,color) VALUES
 ('Identity & Passport',90,'Shield','#4F46E5'),('Licenses & Permits',45,'BadgeCheck','#0EA5E9'),
 ('Insurance Policies',30,'Umbrella','#16A34A'),('Compliance & Certs',60,'FileCheck2','#F59E0B'),
 ('Contracts & Leases',45,'FileText','#64748B'),('Vehicle & Fleet',30,'Car','#EF4444');
