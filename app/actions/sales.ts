"use server"

import { sql } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { requireAuth } from "@/lib/session"

export async function createSale(formData: FormData) {
  try {
    console.log("Starting createSale function")

    // Get user authentication
    let user
    try {
      user = await requireAuth()
      console.log("User authenticated:", user?.id)
    } catch (authError) {
      console.error("Authentication failed:", authError)
      return { success: false, error: "Anda harus login terlebih dahulu" }
    }

    // Extract form data according to actual database schema
    const customerId = Number.parseInt(formData.get("customer_id") as string)
    const vehicleId = Number.parseInt(formData.get("vehicle_id") as string)
    const saleDate = formData.get("sale_date") as string
    const salePrice = Number.parseFloat(formData.get("sale_price") as string)
    const paymentMethod = formData.get("payment_method") as string
    const notes = (formData.get("notes") as string) || ""

    console.log("Form data extracted:", {
      customerId,
      vehicleId,
      saleDate,
      salePrice,
      paymentMethod,
      notes,
    })

    // Validate required fields
    if (!customerId || isNaN(customerId)) {
      return { success: false, error: "ID pelanggan tidak valid" }
    }
    if (!vehicleId || isNaN(vehicleId)) {
      return { success: false, error: "ID kendaraan tidak valid" }
    }
    if (!saleDate) {
      return { success: false, error: "Tanggal jual harus diisi" }
    }
    if (!salePrice || salePrice <= 0) {
      return { success: false, error: "Harga jual harus lebih dari 0" }
    }
    if (!paymentMethod) {
      return { success: false, error: "Metode pembayaran harus dipilih" }
    }

    console.log("Validation passed")

    // Get vehicle data
    let vehicle
    try {
      const vehicles = await sql("SELECT * FROM vehicles WHERE id = ?", [vehicleId])
      vehicle = vehicles[0]
      console.log("Vehicle found:", vehicle?.id)
    } catch (dbError) {
      console.error("Database error getting vehicle:", dbError)
      return { success: false, error: "Gagal mengambil data kendaraan" }
    }

    if (!vehicle) {
      return { success: false, error: "Kendaraan tidak ditemukan" }
    }

    if (vehicle.status !== "available") {
      return { success: false, error: "Kendaraan tidak tersedia untuk dijual" }
    }

    try {
      // Create sale record using actual database schema
      const saleResult = await sql(
        `INSERT INTO sales (vehicle_id, customer_id, sale_price, sale_date, payment_method, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [vehicleId, customerId, salePrice, saleDate, paymentMethod, notes],
      )

      console.log("Sale record created:", saleResult.insertId)

      // Update vehicle status to sold (only update status, not sold_date or sold_price since they don't exist)
      await sql("UPDATE vehicles SET status = 'sold' WHERE id = ?", [vehicleId])

      console.log("Vehicle status updated to sold")

      // Create journal entry (optional - simplified)
      try {
        const entryNumber = `JE-${Date.now()}`
        await sql(
          `INSERT INTO journal_entries (entry_number, entry_date, description, reference_type, total_amount, created_at)
           VALUES (?, ?, ?, ?, ?, NOW())`,
          [
            entryNumber,
            saleDate,
            `Penjualan ${vehicle.make} ${vehicle.model} - Rp ${salePrice.toLocaleString()}`,
            "sale",
            salePrice,
          ],
        )
        console.log("Journal entry created")
      } catch (journalError) {
        console.warn("Failed to create journal entry:", journalError)
        // Don't fail the sale if journal creation fails
      }

      // Revalidate paths
      revalidatePath("/vehicles")
      revalidatePath("/journal")
      revalidatePath("/dashboard")
      revalidatePath("/reports")

      console.log("Sale completed successfully")
      return { success: true, saleId: saleResult.insertId }
    } catch (dbError) {
      console.error("Database error during sale creation:", dbError)
      return { success: false, error: "Gagal menyimpan data penjualan: " + (dbError as Error).message }
    }
  } catch (error) {
    console.error("Unexpected error in createSale:", error)
    return { success: false, error: "Terjadi kesalahan sistem: " + (error as Error).message }
  }
}

export async function getSalesWithFallback() {
  try {
    return await sql(`
      SELECT s.*, c.name as customer_name, v.make, v.model, v.year, v.color, v.vin
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN vehicles v ON s.vehicle_id = v.id
      ORDER BY s.sale_date DESC
    `)
  } catch (error) {
    console.warn("Database not available, using demo data")
    return [
      {
        id: 1,
        customer_name: "John Doe",
        make: "Toyota",
        model: "Avanza",
        year: 2023,
        sale_date: "2024-01-15",
        sale_price: 220000000,
        payment_method: "cash",
      },
    ]
  }
}
