-- Smart Pharmacy Inventory & Medicine Expiry Management System
-- MySQL 8.x schema. Hibernate (ddl-auto=update) creates these automatically;
-- this script is the submission copy and can also be run manually.

CREATE DATABASE IF NOT EXISTS pharmacy_db;
USE pharmacy_db;

CREATE TABLE IF NOT EXISTS admin (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,            -- BCrypt hash
    full_name  VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS medicine (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    name                VARCHAR(120) NOT NULL UNIQUE,
    manufacturer        VARCHAR(120),
    category            VARCHAR(60),
    price               DECIMAL(10,2) NOT NULL,
    low_stock_threshold INT NOT NULL,
    created_at          DATETIME(6) NOT NULL
);

CREATE TABLE IF NOT EXISTS batch (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    medicine_id   BIGINT NOT NULL,
    batch_number  VARCHAR(50) NOT NULL,
    quantity      INT NOT NULL,
    expiry_date   DATE NOT NULL,
    CONSTRAINT fk_batch_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(id),
    CONSTRAINT uq_batch_medicine_number UNIQUE (medicine_id, batch_number)
);

CREATE TABLE IF NOT EXISTS sale (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    sale_date      DATETIME(6) NOT NULL,
    customer_name  VARCHAR(100),
    total_amount   DECIMAL(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS sale_details (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    sale_id      BIGINT NOT NULL,
    medicine_id  BIGINT NOT NULL,
    batch_id     BIGINT NOT NULL,
    quantity     INT NOT NULL,
    unit_price   DECIMAL(10,2) NOT NULL,
    subtotal     DECIMAL(12,2) NOT NULL,
    CONSTRAINT fk_sd_sale     FOREIGN KEY (sale_id)     REFERENCES sale(id),
    CONSTRAINT fk_sd_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(id),
    CONSTRAINT fk_sd_batch    FOREIGN KEY (batch_id)    REFERENCES batch(id)
);

CREATE INDEX idx_batch_expiry ON batch (expiry_date);
CREATE INDEX idx_sale_date    ON sale (sale_date);
