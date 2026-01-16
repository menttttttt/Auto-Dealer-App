-- COMPLETE DATABASE RECREATION SCRIPT
-- Use this if cleanup doesn't work - completely recreates everything

-- Step 1: Drop the entire database
DROP DATABASE IF EXISTS autodealer_pro;

-- Step 2: Create fresh database
CREATE DATABASE autodealer_pro;
USE autodealer_pro;

-- Step 3: Create all tables WITHOUT foreign key constraints
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    parent_id INT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    color VARCHAR(30) NOT NULL,
    vin_number VARCHAR(50) UNIQUE NOT NULL,
    purchase_price DECIMAL(15,2) NOT NULL,
    selling_price DECIMAL(15,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'available',
    purchase_date DATE,
    sold_date DATE,
    sold_price DECIMAL(15,2),
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE journal_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entry_number VARCHAR(20) UNIQUE NOT NULL,
    entry_date DATE NOT NULL,
    description TEXT NOT NULL,
    reference_type VARCHAR(20),
    reference_id INT,
    total_amount DECIMAL(15,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'posted',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE journal_entry_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    journal_entry_id INT,
    account_id INT,
    debit_amount DECIMAL(15,2) DEFAULT 0,
    credit_amount DECIMAL(15,2) DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id INT,
    vehicle_id INT,
    sale_date DATE NOT NULL,
    sale_price DECIMAL(15,2) NOT NULL,
    down_payment DECIMAL(15,2) DEFAULT 0,
    financing_amount DECIMAL(15,2) DEFAULT 0,
    journal_entry_id INT,
    status VARCHAR(20) DEFAULT 'completed',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 4: Create indexes for performance
CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX idx_journal_entries_number ON journal_entries(entry_number);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_accounts_type ON accounts(type);
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_vehicles_brand_model ON vehicles(brand, model);

-- Step 5: Insert initial data
INSERT INTO users (username, email, password_hash, full_name, role) VALUES 
('Clarence', 'clarence@autodealer.com', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'Clarence Administrator', 'admin');

INSERT INTO accounts (code, name, type) VALUES 
('1000', 'Kas', 'asset'),
('1100', 'Bank BCA', 'asset'),
('1200', 'Piutang Dagang', 'asset'),
('1300', 'Persediaan Kendaraan', 'asset'),
('1400', 'Perlengkapan Kantor', 'asset'),
('1500', 'Peralatan', 'asset'),
('1600', 'Akumulasi Penyusutan Peralatan', 'asset'),
('2000', 'Hutang Dagang', 'liability'),
('2100', 'Hutang Bank', 'liability'),
('2200', 'Hutang Gaji', 'liability'),
('3000', 'Modal Pemilik', 'equity'),
('3100', 'Laba Ditahan', 'equity'),
('4000', 'Penjualan Kendaraan', 'income'),
('4100', 'Pendapatan Servis', 'income'),
('4200', 'Pendapatan Lain-lain', 'income'),
('5000', 'Harga Pokok Penjualan', 'expense'),
('5100', 'Beban Gaji', 'expense'),
('5200', 'Beban Listrik', 'expense'),
('5300', 'Beban Sewa', 'expense'),
('5400', 'Beban Pemasaran', 'expense'),
('5500', 'Beban Penyusutan', 'expense'),
('5600', 'Beban Administrasi', 'expense');

INSERT INTO vehicles (brand, model, year, color, vin_number, purchase_price, selling_price, purchase_date) VALUES 
('Toyota', 'Avanza', 2023, 'Putih', 'TOY2023AVZ001', 200000000, 220000000, '2024-01-01'),
('Honda', 'Civic', 2023, 'Hitam', 'HON2023CIV001', 500000000, 550000000, '2024-01-02'),
('Mitsubishi', 'Pajero', 2023, 'Silver', 'MIT2023PAJ001', 600000000, 650000000, '2024-01-03'),
('Suzuki', 'Ertiga', 2023, 'Biru', 'SUZ2023ERT001', 230000000, 250000000, '2024-01-04'),
('Daihatsu', 'Xenia', 2023, 'Merah', 'DAI2023XEN001', 190000000, 210000000, '2024-01-05');

INSERT INTO customers (name, email, phone, address) VALUES 
('John Doe', 'john@email.com', '081234567890', 'Jl. Sudirman No. 123, Jakarta'),
('Jane Smith', 'jane@email.com', '081234567891', 'Jl. Thamrin No. 456, Jakarta'),
('Bob Johnson', 'bob@email.com', '081234567892', 'Jl. Gatot Subroto No. 789, Jakarta');

SELECT 'Database recreated successfully!' as Status;
