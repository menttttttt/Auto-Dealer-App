-- ============================================
-- COMPLETE FRESH DATABASE SETUP FOR AUTODEALER PRO
-- ============================================

-- Drop and create fresh database
DROP DATABASE IF EXISTS autodealer_pro;
CREATE DATABASE autodealer_pro;
USE autodealer_pro;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- VEHICLES TABLE
-- ============================================
CREATE TABLE vehicles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  make VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  year INT NOT NULL,
  color VARCHAR(30),
  vin VARCHAR(17) UNIQUE,
  license_plate VARCHAR(20),
  purchase_price DECIMAL(15,2),
  selling_price DECIMAL(15,2),
  total_additional_costs DECIMAL(15,2) DEFAULT 0.00,
  status ENUM('available', 'sold', 'reserved') DEFAULT 'available',
  image_url VARCHAR(500),
  notes TEXT,
  purchase_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- STNK TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS stnk (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  expiration_date DATE NOT NULL,
  annual_tax_amount DECIMAL(15, 2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ============================================
-- CUSTOMERS TABLE
-- ============================================
CREATE TABLE customers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- JOURNAL ENTRIES TABLE
-- ============================================
CREATE TABLE journal_entries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  entry_number VARCHAR(20) UNIQUE NOT NULL,
  entry_date DATE NOT NULL,
  description TEXT NOT NULL,
  reference_type ENUM('sale', 'purchase', 'expense', 'income', 'adjustment', 'none') DEFAULT 'none',
  reference_id INT,
  total_amount DECIMAL(15,2) DEFAULT 0.00,
  file_url VARCHAR(500),
  file_name VARCHAR(255),
  file_size INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- SALES TABLE
-- ============================================
CREATE TABLE sales (
  id INT PRIMARY KEY AUTO_INCREMENT,
  vehicle_id INT NOT NULL,
  customer_id INT NOT NULL,
  sale_price DECIMAL(15,2) NOT NULL,
  sale_date DATE NOT NULL,
  payment_method ENUM('cash', 'financing', 'trade') DEFAULT 'cash',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- ============================================
-- VEHICLE ADDITIONAL COSTS TABLE
-- ============================================
CREATE TABLE vehicle_additional_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  cost_type VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  cost_date DATE NOT NULL,
  receipt_number VARCHAR(50),
  supplier_vendor VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX idx_journal_entries_number ON journal_entries(entry_number);
CREATE INDEX idx_journal_entries_type ON journal_entries(reference_type);

CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_make_model ON vehicles(make, model);

CREATE INDEX idx_sales_date ON sales(sale_date);

CREATE INDEX idx_vehicle_additional_costs_vehicle_id ON vehicle_additional_costs(vehicle_id);
CREATE INDEX idx_vehicle_additional_costs_date ON vehicle_additional_costs(cost_date);
CREATE INDEX idx_vehicle_additional_costs_type ON vehicle_additional_costs(cost_type);

-- ============================================
-- TRIGGERS
-- ============================================
DELIMITER //

CREATE TRIGGER update_vehicle_total_costs_after_insert
AFTER INSERT ON vehicle_additional_costs
FOR EACH ROW
BEGIN
  UPDATE vehicles 
  SET total_additional_costs = (
    SELECT COALESCE(SUM(amount), 0)
    FROM vehicle_additional_costs
    WHERE vehicle_id = NEW.vehicle_id
  )
  WHERE id = NEW.vehicle_id;
END//

CREATE TRIGGER update_vehicle_total_costs_after_update
AFTER UPDATE ON vehicle_additional_costs
FOR EACH ROW
BEGIN
  UPDATE vehicles 
  SET total_additional_costs = (
    SELECT COALESCE(SUM(amount), 0)
    FROM vehicle_additional_costs
    WHERE vehicle_id = NEW.vehicle_id
  )
  WHERE id = NEW.vehicle_id;

  IF OLD.vehicle_id != NEW.vehicle_id THEN
    UPDATE vehicles 
    SET total_additional_costs = (
      SELECT COALESCE(SUM(amount), 0)
      FROM vehicle_additional_costs
      WHERE vehicle_id = OLD.vehicle_id
    )
    WHERE id = OLD.vehicle_id;
  END IF;
END//

CREATE TRIGGER update_vehicle_total_costs_after_delete
AFTER DELETE ON vehicle_additional_costs
FOR EACH ROW
BEGIN
  UPDATE vehicles 
  SET total_additional_costs = (
    SELECT COALESCE(SUM(amount), 0)
    FROM vehicle_additional_costs
    WHERE vehicle_id = OLD.vehicle_id
  )
  WHERE id = OLD.vehicle_id;
END//

DELIMITER ;

-- ============================================
-- INSERT DEFAULT ADMIN USER ONLY
-- ============================================
INSERT INTO users (username, password, full_name, role)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');
