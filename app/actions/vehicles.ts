"use server"

import { sql } from "@/lib/db"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"

export async function getVehicles() {
  try {
    const vehicles = await sql(`
      SELECT * FROM vehicles 
      ORDER BY created_at DESC
    `)

    return {
      success: true,
      data: vehicles,
    }
  } catch (error) {
    console.error("Error fetching vehicles:", error)
    return {
      success: false,
      error: "Gagal mengambil data kendaraan",
      data: [],
    }
  }
}

export async function createVehicle(formData: FormData) {
  try {
    await requireAuth()

    const make = formData.get("make") as string
    const model = formData.get("model") as string
    const year = Number.parseInt(formData.get("year") as string)
    const color = formData.get("color") as string
    const vin = formData.get("vin") as string
    const license_plate = formData.get("license_plate") as string
    const purchase_price = Number.parseFloat(formData.get("purchase_price") as string)
    const selling_price = Number.parseFloat(formData.get("selling_price") as string)
    const status = formData.get("status") as string
    const notes = formData.get("notes") as string
    const imageFile = formData.get("image") as File
    const purchase_date = formData.get("purchase_date") as string // Get purchase_date

    let image_url = null

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Create unique filename
      const timestamp = Date.now()
      const extension = imageFile.name.split(".").pop()
      const filename = `vehicle_${timestamp}.${extension}`

      // Ensure upload directory exists
      const uploadDir = join(process.cwd(), "public", "uploads", "vehicles")
      await mkdir(uploadDir, { recursive: true })

      // Save file
      const filepath = join(uploadDir, filename)
      await writeFile(filepath, buffer)

      image_url = `/uploads/vehicles/${filename}`
    }

    const result = await sql(
      `
      INSERT INTO vehicles (make, model, year, color, vin, license_plate, purchase_price, selling_price, status, notes, image_url, purchase_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        make,
        model,
        year,
        color || null,
        vin || null,
        license_plate || null,
        purchase_price,
        selling_price,
        status,
        notes || null,
        image_url,
        purchase_date || null, // Add purchase_date
      ],
    )

    revalidatePath("/vehicles")

    return {
      success: true,
      message: "Kendaraan berhasil ditambahkan",
    }
  } catch (error) {
    console.error("Error creating vehicle:", error)
    return {
      success: false,
      error: "Gagal menambahkan kendaraan",
    }
  }
}

export async function updateVehicle(id: number, formData: FormData) {
  try {
    await requireAuth()

    const make = formData.get("make") as string
    const model = formData.get("model") as string
    const year = Number.parseInt(formData.get("year") as string)
    const color = formData.get("color") as string
    const vin = formData.get("vin") as string
    const license_plate = formData.get("license_plate") as string
    const purchase_price = Number.parseFloat(formData.get("purchase_price") as string)
    const selling_price = Number.parseFloat(formData.get("selling_price") as string)
    const status = formData.get("status") as string
    const notes = formData.get("notes") as string
    const imageFile = formData.get("image") as File
    const purchase_date = formData.get("purchase_date") as string // Get purchase_date

    let image_url = null

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Create unique filename
      const timestamp = Date.now()
      const extension = imageFile.name.split(".").pop()
      const filename = `vehicle_${timestamp}.${extension}`

      // Ensure upload directory exists
      const uploadDir = join(process.cwd(), "public", "uploads", "vehicles")
      await mkdir(uploadDir, { recursive: true })

      // Save file
      const filepath = join(uploadDir, filename)
      await writeFile(filepath, buffer)

      image_url = `/uploads/vehicles/${filename}`
    }

    // Build update query
    let updateQuery = `
      UPDATE vehicles 
      SET make = ?, model = ?, year = ?, color = ?, vin = ?, license_plate = ?, 
          purchase_price = ?, selling_price = ?, status = ?, notes = ?, purchase_date = ?, updated_at = NOW()
    `
    const params = [
      make,
      model,
      year,
      color || null,
      vin || null,
      license_plate || null,
      purchase_price,
      selling_price,
      status,
      notes || null,
      purchase_date || null, // Add purchase_date
    ]

    if (image_url) {
      updateQuery += `, image_url = ?`
      params.push(image_url)
    }

    updateQuery += ` WHERE id = ?`
    params.push(id)

    await sql(updateQuery, params)

    revalidatePath("/vehicles")

    return {
      success: true,
      message: "Kendaraan berhasil diperbarui",
    }
  } catch (error) {
    console.error("Error updating vehicle:", error)
    return {
      success: false,
      error: "Gagal memperbarui kendaraan",
    }
  }
}

export async function deleteVehicle(id: number) {
  try {
    await requireAuth()

    await sql(`DELETE FROM vehicles WHERE id = ?`, [id])

    revalidatePath("/vehicles")

    return {
      success: true,
      message: "Kendaraan berhasil dihapus",
    }
  } catch (error) {
    console.error("Error deleting vehicle:", error)
    return {
      success: false,
      error: "Gagal menghapus kendaraan",
    }
  }
}

export async function sellVehicle(vehicleId: number, formData: FormData) {
  try {
    await requireAuth()

    const customer_id = Number.parseInt(formData.get("customer_id") as string)
    const sale_date = formData.get("sale_date") as string
    const sale_price = Number.parseFloat(formData.get("sale_price") as string)
    const payment_method = formData.get("payment_method") as string
    const notes = formData.get("notes") as string

    console.log("Selling vehicle:", { vehicleId, customer_id, sale_date, sale_price, payment_method, notes })

    // Insert sale record
    await sql(
      `
      INSERT INTO sales (vehicle_id, customer_id, sale_price, sale_date, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
      [vehicleId, customer_id, sale_price, sale_date, payment_method, notes || null],
    )

    // Update vehicle status to sold
    await sql(
      `
      UPDATE vehicles 
      SET status = 'sold', updated_at = NOW()
      WHERE id = ?
    `,
      [vehicleId],
    )

    revalidatePath("/vehicles")
    revalidatePath("/sales")

    return {
      success: true,
      message: "Kendaraan berhasil dijual",
    }
  } catch (error) {
    console.error("Error selling vehicle:", error)
    return {
      success: false,
      error: "Gagal menjual kendaraan: " + (error as Error).message,
    }
  }
}
