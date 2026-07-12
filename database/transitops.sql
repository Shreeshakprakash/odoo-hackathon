CREATE DATABASE transitops;
USE transitops;

CREATE TABLE roles (
    role_id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles(role_name)
VALUES
('Fleet Manager'),
('Driver'),
('Safety Officer'),
('Financial Analyst');

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(role_id)
    REFERENCES roles(role_id)
);

INSERT INTO users(full_name,email,password,role_id)
VALUES
('Rahul Sharma','fleet@transit.com','12345',1),
('Alex','driver@transit.com','12345',2),
('Neha','safety@transit.com','12345',3),
('Karan','finance@transit.com','12345',4);

CREATE TABLE vehicles (

    vehicle_id INT AUTO_INCREMENT PRIMARY KEY,

    registration_number VARCHAR(30) NOT NULL UNIQUE,

    vehicle_name VARCHAR(100) NOT NULL,

    vehicle_type VARCHAR(50) NOT NULL,

    max_load_capacity DECIMAL(10,2) NOT NULL,

    odometer DECIMAL(10,2) DEFAULT 0,

    acquisition_cost DECIMAL(12,2) NOT NULL,

    status ENUM(
        'Available',
        'On Trip',
        'In Shop',
        'Retired'
    ) DEFAULT 'Available'
);

INSERT INTO vehicles
(registration_number,vehicle_name,vehicle_type,max_load_capacity,odometer,acquisition_cost,status)
VALUES
('KA01AB1234','Van-01','Van',1000,12000,850000,'Available'),
('KA02CD5678','Truck-01','Truck',5000,25000,2200000,'Available'),
('KA03EF9012','Mini Truck','Mini Truck',2000,18000,1500000,'In Shop');

CREATE TABLE drivers (

    driver_id INT AUTO_INCREMENT PRIMARY KEY,

    driver_name VARCHAR(100) NOT NULL,

    license_number VARCHAR(50) NOT NULL UNIQUE,

    license_category VARCHAR(50) NOT NULL,

    license_expiry DATE NOT NULL,

    contact_number VARCHAR(15),

    safety_score INT DEFAULT 100,

    status ENUM(
        'Available',
        'On Trip',
        'Off Duty',
        'Suspended'
    ) DEFAULT 'Available'
);

INSERT INTO drivers
(driver_name,license_number,license_category,license_expiry,contact_number,safety_score,status)
VALUES
('Alex','DL12345','HMV','2028-12-31','9876543210',95,'Available'),

('John','DL67890','LMV','2027-06-30','9123456789',88,'Available'),

('David','DL11111','HMV','2026-10-20','9988776655',91,'Off Duty');

-- Additional sample drivers matching frontend mocks
INSERT INTO drivers (driver_name,license_number,license_category,license_expiry,contact_number,safety_score,status)
VALUES
('John Doe','DL-9827415','Class A','2028-11-14','+15550192834',94,'Available'),
('Alex Morgan','DL-2233445','Class B','2026-09-30','+15553342211',88,'On Trip'),
('Priya Patel','DL-5566778','Class C','2025-04-12','+15557789900',76,'Off Duty'),
('Carlos Rodriguez','DL-6677889','Special Heavy','2029-01-20','+15554412233',82,'Available'),
('Maya Chen','DL-9988776','Class A','2027-07-08','+15559923344',91,'Available');


CREATE TABLE trips (

    trip_id INT AUTO_INCREMENT PRIMARY KEY,

    source VARCHAR(100) NOT NULL,

    destination VARCHAR(100) NOT NULL,

    vehicle_id INT NOT NULL,

    driver_id INT NOT NULL,

    cargo_weight DECIMAL(10,2) NOT NULL,

    planned_distance DECIMAL(10,2) NOT NULL,

    actual_distance DECIMAL(10,2),

    revenue DECIMAL(12,2) DEFAULT 0,

    start_time DATETIME,

    end_time DATETIME,

    final_odometer DECIMAL(10,2),

    fuel_consumed DECIMAL(10,2),

    status ENUM(
        'Draft',
        'Dispatched',
        'Completed',
        'Cancelled'
    ) DEFAULT 'Draft',

    FOREIGN KEY(vehicle_id)
        REFERENCES vehicles(vehicle_id),

    FOREIGN KEY(driver_id)
        REFERENCES drivers(driver_id)
);



CREATE TABLE maintenance_logs (

    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,

    vehicle_id INT NOT NULL,

    maintenance_type VARCHAR(100) NOT NULL,

    description TEXT,

    maintenance_cost DECIMAL(10,2),

    start_date DATE,

    end_date DATE,

    status ENUM(
        'Open',
        'Closed'
    ) DEFAULT 'Open',

    FOREIGN KEY(vehicle_id)
        REFERENCES vehicles(vehicle_id)
);



CREATE TABLE fuel_logs (

    fuel_log_id INT AUTO_INCREMENT PRIMARY KEY,

    vehicle_id INT NOT NULL,

    trip_id INT,

    liters DECIMAL(10,2) NOT NULL,

    fuel_cost DECIMAL(10,2) NOT NULL,

    fuel_date DATE NOT NULL,

    FOREIGN KEY(vehicle_id)
        REFERENCES vehicles(vehicle_id),

    FOREIGN KEY(trip_id)
        REFERENCES trips(trip_id)
);



CREATE TABLE expenses (

    expense_id INT AUTO_INCREMENT PRIMARY KEY,

    vehicle_id INT NOT NULL,

    expense_type ENUM(
        'Toll',
        'Maintenance',
        'Other'
    ) NOT NULL,

    amount DECIMAL(10,2) NOT NULL,

    expense_date DATE NOT NULL,

    remarks TEXT,

    FOREIGN KEY(vehicle_id)
        REFERENCES vehicles(vehicle_id)
);

show tables;

