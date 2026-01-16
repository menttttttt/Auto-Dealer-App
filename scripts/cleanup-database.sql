-- COMPLETE DATABASE CLEANUP SCRIPT
-- Run this script to completely clean and recreate the database

-- Step 1: Drop all foreign key constraints (if they exist)
USE autodealer_pro;

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Drop all existing foreign key constraints
ALTER TABLE sales DROP FOREIGN KEY IF EXISTS sales_ibfk_1;
ALTER TABLE sales DROP FOREIGN KEY IF EXISTS sales_ibfk_2;
ALTER TABLE sales DROP FOREIGN KEY IF EXISTS sales_ibfk_3;
ALTER TABLE sales DROP FOREIGN KEY IF EXISTS sales_ibfk_4;

ALTER TABLE journal_entries DROP FOREIGN KEY IF EXISTS journal_entries_ibfk_1;

ALTER TABLE journal_entry_details DROP FOREIGN KEY IF EXISTS journal_entry_details_ibfk_1;
ALTER TABLE journal_entry_details DROP FOREIGN KEY IF EXISTS journal_entry_details_ibfk_2;

ALTER TABLE accounts DROP FOREIGN KEY IF EXISTS accounts_ibfk_1;

-- Step 2: Delete all data from tables (in correct order)
DELETE FROM journal_entry_details;
DELETE FROM journal_entries;
DELETE FROM sales;
DELETE FROM vehicles;
DELETE FROM customers;
DELETE FROM accounts;
DELETE FROM users;

-- Step 3: Reset auto increment counters
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE accounts AUTO_INCREMENT = 1;
ALTER TABLE vehicles AUTO_INCREMENT = 1;
ALTER TABLE customers AUTO_INCREMENT = 1;
ALTER TABLE journal_entries AUTO_INCREMENT = 1;
ALTER TABLE journal_entry_details AUTO_INCREMENT = 1;
ALTER TABLE sales AUTO_INCREMENT = 1;

-- Step 4: Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Step 5: Insert fresh data
-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES 
('Clarence', 'clarence@autodealer.com', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'Clarence Administrator', 'admin');

-- Insert Chart of Accounts
INSERT INTO accounts (code, name, type) VALUES 
-- Assets
('1000', 'Kas', 'asset'),
('1100', 'Bank BCA', 'asset'),
('1200', 'Piutang Dagang', 'asset'),
('1300', 'Persediaan Kendaraan', 'asset'),
('1400', 'Perlengkapan Kantor', 'asset'),
('1500', 'Peralatan', 'asset'),
('1600', 'Akumulasi Penyusutan Peralatan', 'asset'),

-- Liabilities
('2000', 'Hutang Dagang', 'liability'),
('2100', 'Hutang Bank', 'liability'),
('2200', 'Hutang Gaji', 'liability'),

-- Equity
('3000', 'Modal Pemilik', 'equity'),
('3100', 'Laba Ditahan', 'equity'),

-- Income
('4000', 'Penjualan Kendaraan', 'income'),
('4100', 'Pendapatan Servis', 'income'),
('4200', 'Pendapatan Lain-lain', 'income'),

-- Expenses
('5000', 'Harga Pokok Penjualan', 'expense'),
('5100', 'Beban Gaji', 'expense'),
('5200', 'Beban Listrik', 'expense'),
('5300', 'Beban Sewa', 'expense'),
('5400', 'Beban Pemasaran', 'expense'),
('5500', 'Beban Penyusutan', 'expense'),
('5600', 'Beban Administrasi', 'expense');

-- Insert sample vehicles
INSERT INTO vehicles (brand, model, year, color, vin_number, purchase_price, selling_price, purchase_date) VALUES 
('Toyota', 'Avanza', 2023, 'Putih', 'TOY2023AVZ001', 200000000, 220000000, '2024-01-01'),
('Honda', 'Civic', 2023, 'Hitam', 'HON2023CIV001', 500000000, 550000000, '2024-01-02'),
('Mitsubishi', 'Pajero', 2023, 'Silver', 'MIT2023PAJ001', 600000000, 650000000, '2024-01-03'),
('Suzuki', 'Ertiga', 2023, 'Biru', 'SUZ2023ERT001', 230000000, 250000000, '2024-01-04'),
('Daihatsu', 'Xenia', 2023, 'Merah', 'DAI2023XEN001', 190000000, 210000000, '2024-01-05');

-- Insert sample customers
INSERT INTO customers (name, email, phone, address) VALUES 
('John Doe', 'john@email.com', '081234567890', 'Jl. Sudirman No. 123, Jakarta'),
('Jane Smith', 'jane@email.com', '081234567891', 'Jl. Thamrin No. 456, Jakarta'),
('Bob Johnson', 'bob@email.com', '081234567892', 'Jl. Gatot Subroto No. 789, Jakarta');

SELECT 'Database cleanup completed successfully!' as Status;
