import mysql from "mysql2/promise"

// Create MySQL connection pool
const pool = mysql.createPool({
  host: "localhost",
  user: "root", // Default XAMPP user
  password: "", // Default XAMPP password (empty)
  database: "autodealer_pro", // Updated database name
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

// Helper function to execute queries
export async function sql(query: string, params: any[] = []) {
  try {
    const [rows, fields] = await pool.execute(query, params)

    // For INSERT queries, return the result with insertId
    if (query.trim().toUpperCase().startsWith("INSERT")) {
      return { insertId: (rows as any).insertId, ...rows }
    }

    return rows
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

// Update all existing functions to use MySQL syntax and new schema
export async function getUsers() {
  return await sql("SELECT id, username, full_name, role, created_at FROM users ORDER BY created_at DESC")
}

export async function getUserByUsername(username: string) {
  const users = await sql("SELECT * FROM users WHERE username = ?", [username])
  return users[0] || null
}

export async function getVehicles() {
  return await sql(`
    SELECT v.*, 
           COALESCE(SUM(vac.amount), 0) as total_additional_costs
    FROM vehicles v
    LEFT JOIN vehicle_additional_costs vac ON v.id = vac.vehicle_id
    GROUP BY v.id
    ORDER BY v.created_at DESC
  `)
}

export async function getAvailableVehicles() {
  return await sql(`
    SELECT v.*, 
           COALESCE(SUM(vac.amount), 0) as total_additional_costs
    FROM vehicles v
    LEFT JOIN vehicle_additional_costs vac ON v.id = vac.vehicle_id
    WHERE v.status = "available"
    GROUP BY v.id
    ORDER BY v.created_at DESC
  `)
}

export async function getJournalEntries(limit = 50) {
  return await sql(
    `SELECT * FROM journal_entries 
     ORDER BY entry_date DESC, created_at DESC 
     LIMIT ?`,
    [limit],
  )
}

export async function getCustomers() {
  return await sql("SELECT * FROM customers ORDER BY name")
}

export async function getSales() {
  return await sql(`
    SELECT s.*, c.name as customer_name, v.make, v.model, v.year, v.color
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN vehicles v ON s.vehicle_id = v.id
    ORDER BY s.sale_date DESC
  `)
}

export async function getVehiclesWithSales() {
  return await sql(`
    SELECT v.*, 
           s.sale_price as actual_sale_price, 
           s.sale_date, 
           s.payment_method, 
           c.name as buyer_name,
           COALESCE(SUM(vac.amount), 0) as total_additional_costs
    FROM vehicles v
    LEFT JOIN sales s ON v.id = s.vehicle_id
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN vehicle_additional_costs vac ON v.id = vac.vehicle_id
    GROUP BY v.id, s.id, c.id
    ORDER BY v.created_at DESC
  `)
}

export async function getVehiclesWithFallback() {
  try {
    return await getVehiclesWithSales()
  } catch (error) {
    console.warn("Database not available, using demo data")
    return [
      {
        id: 1,
        make: "Toyota",
        model: "Camry",
        year: 2023,
        color: "White",
        status: "available",
        purchase_price: 350000000,
        selling_price: 400000000,
        total_additional_costs: 2500000,
        vin: "TOY2023CAM001",
        license_plate: "B 1234 ABC",
        actual_sale_price: null,
        sale_date: null,
        buyer_name: null,
        purchase_date: "2023-01-01", // Added for fallback
      },
      {
        id: 2,
        make: "Honda",
        model: "Civic",
        year: 2023,
        color: "Black",
        status: "sold",
        purchase_price: 300000000,
        selling_price: 350000000,
        total_additional_costs: 1200000,
        vin: "HON2023CIV001",
        license_plate: "B 5678 DEF",
        actual_sale_price: 345000000,
        sale_date: "2024-01-10",
        buyer_name: "John Doe",
        purchase_date: "2023-05-15", // Added for fallback
      },
      {
        id: 3,
        make: "Nissan",
        model: "Altima",
        year: 2023,
        color: "Silver",
        status: "sold",
        purchase_price: 380000000,
        selling_price: 430000000,
        total_additional_costs: 300000,
        vin: "NIS2023ALT001",
        license_plate: "B 9012 GHI",
        actual_sale_price: 425000000,
        sale_date: "2024-01-15",
        buyer_name: "Jane Smith",
        purchase_date: "2023-09-20", // Added for fallback
      },
    ]
  }
}

export async function getCustomersWithFallback() {
  try {
    return await getCustomers()
  } catch (error) {
    console.warn("Database not available, using demo data")
    return [
      {
        id: 1,
        name: "John Doe",
        email: "john@email.com",
        phone: "081234567890",
        address: "Jl. Sudirman No. 123, Jakarta",
        created_at: "2024-01-01",
      },
      {
        id: 2,
        name: "Jane Smith",
        email: "jane@email.com",
        phone: "081234567891",
        address: "Jl. Thamrin No. 456, Jakarta",
        created_at: "2024-01-02",
      },
    ]
  }
}

export async function getJournalEntriesWithFallback(limit = 50) {
  try {
    return await getJournalEntries(limit)
  } catch (error) {
    console.warn("Database not available, using demo data")
    return [
      {
        id: 1,
        entry_number: "JE-2024-001",
        entry_date: "2024-01-15",
        description: "Penjualan kendaraan Honda Civic kepada John Doe",
        reference_type: "sale",
        total_amount: 350000000,
        created_at: "2024-01-15T10:30:00",
      },
    ]
  }
}

export async function getSalesWithFallback() {
  try {
    return await getSales()
  } catch (error) {
    console.warn("Database not available, using demo data")
    return [
      {
        id: 1,
        customer_name: "John Doe",
        make: "Honda",
        model: "Civic",
        year: 2023,
        sale_date: "2024-01-15",
        sale_price: 350000000,
        payment_method: "financing",
        vehicle_id: 2,
      },
    ]
  }
}

export async function getSTNKs() {
  return await sql(`
    SELECT s.id, s.owner_name, s.expiration_date, s.annual_tax_amount, s.notes,
           v.license_plate, v.make, v.model, v.id as vehicle_id
    FROM stnk s
    JOIN vehicles v ON s.vehicle_id = v.id
    ORDER BY s.expiration_date ASC
  `)
}

export async function getSTNKById(id: number) {
  const stnk = await sql(
    `
    SELECT s.id, s.owner_name, s.expiration_date, s.annual_tax_amount, s.notes,
           v.license_plate, v.make, v.model, v.id as vehicle_id
    FROM stnk s
    JOIN vehicles v ON s.vehicle_id = v.id
    WHERE s.id = ?
  `,
    [id],
  )
  return stnk[0] || null
}

export async function getVehiclesForSTNKForm() {
  return await sql(`
    SELECT id, license_plate, make, model FROM vehicles ORDER BY license_plate ASC
  `)
}

export async function getSTNKsWithFallback() {
  try {
    return await getSTNKs()
  } catch (error) {
    console.warn("Database not available, using demo data for STNKs")
    return [
      {
        id: 1,
        vehicle_id: 1,
        license_plate: "B 1234 ABC",
        make: "Toyota",
        model: "Avanza",
        owner_name: "Budi Santoso",
        expiration_date: "2025-01-15",
        annual_tax_amount: 2500000,
        notes: "Pajak tahunan dan STNK",
      },
      {
        id: 2,
        vehicle_id: 2,
        license_plate: "D 5678 EFG",
        make: "Honda",
        model: "Civic",
        owner_name: "Siti Aminah",
        expiration_date: "2024-03-20",
        annual_tax_amount: 3000000,
        notes: "STNK sudah kadaluarsa",
      },
      {
        id: 3,
        vehicle_id: 3,
        license_plate: "L 9012 HIJ",
        make: "Suzuki",
        model: "Ertiga",
        owner_name: "Joko Susilo",
        expiration_date: "2025-06-01",
        annual_tax_amount: 2000000,
        notes: "Akan habis dalam waktu dekat",
      },
    ]
  }
}
