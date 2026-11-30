CREATE DATABASE border_cctv;
USE border_cctv;

CREATE TABLE IF NOT EXISTS cameras (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camera_id VARCHAR(50) NOT NULL UNIQUE,
    camera_name VARCHAR(100) NOT NULL,
    location VARCHAR(150),
    status VARCHAR(30) DEFAULT 'ACTIVE',
    stream_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camera_id VARCHAR(50),
    alert_type VARCHAR(100),
    severity VARCHAR(30),
    message VARCHAR(255),
    status VARCHAR(30) DEFAULT 'OPEN',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS incidents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camera_id VARCHAR(50),
    incident_type VARCHAR(100),
    description VARCHAR(255),
    severity VARCHAR(30),
    status VARCHAR(30) DEFAULT 'OPEN',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    camera_id VARCHAR(50),
    object_type VARCHAR(100),
    confidence DOUBLE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
SHOW TABLES;
USE border_cctv;
SELECT * FROM cameras;
SELECT * FROM cameras ORDER BY id DESC;
SELECT * FROM alerts ORDER BY created_at DESC;
SELECT * FROM incidents ORDER BY created_at DESC;