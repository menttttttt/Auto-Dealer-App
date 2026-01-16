"use server"

import { sql } from "@/lib/db"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"

export async function getVehicleAdditionalCosts(vehicleId: number) {
  try {
    await requireAuth()

    const costs = await sql(
      `SELECT * FROM vehicle_additional_costs 
       WHERE vehicle_id = ? 
       ORDER BY cost_date DESC, created_at DESC`,
      [vehicleId],
    )

    return {
      success: true,
      data: costs,
    }
  } catch (error) {
    console.error("Error fetching vehicle additional costs:", error)
    return {
      success: false,
      error: "Gagal mengambil data tambahan biaya",
      data: [],
    }
  }
}

export async function createVehicleAdditionalCost(formData: FormData) {
  try {
    await requireAuth()

    const vehicleId = Number.parseInt(formData.get("vehicle_id") as string)
    const costType = formData.get("cost_type") as string
    const description = formData.get("description") as string
    const amount = Number.parseFloat(formData.get("amount") as string)
    const costDate = formData.get("cost_date") as string
    const receiptNumber = formData.get("receipt_number") as string
    const supplierVendor = formData.get("supplier_vendor") as string
    const notes = formData.get("notes") as string

    if (!vehicleId || !costType || !description || !amount || !costDate) {
      return { success: false, error: "Semua field wajib harus diisi" }
    }

    if (amount <= 0) {
      return { success: false, error: "Jumlah biaya harus lebih dari 0" }
    }

    await sql(
      `INSERT INTO vehicle_additional_costs 
       (vehicle_id, cost_type, description, amount, cost_date, receipt_number, supplier_vendor, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vehicleId,
        costType,
        description,
        amount,
        costDate,
        receiptNumber || null,
        supplierVendor || null,
        notes || null,
      ],
    )

    revalidatePath("/vehicles")
    return { success: true, message: "Tambahan biaya berhasil ditambahkan" }
  } catch (error) {
    console.error("Error creating vehicle additional cost:", error)
    return { success: false, error: "Gagal menambahkan tambahan biaya" }
  }
}

export async function updateVehicleAdditionalCost(id: number, formData: FormData) {
  try {
    await requireAuth()

    const costType = formData.get("cost_type") as string
    const description = formData.get("description") as string
    const amount = Number.parseFloat(formData.get("amount") as string)
    const costDate = formData.get("cost_date") as string
    const receiptNumber = formData.get("receipt_number") as string
    const supplierVendor = formData.get("supplier_vendor") as string
    const notes = formData.get("notes") as string

    if (!costType || !description || !amount || !costDate) {
      return { success: false, error: "Semua field wajib harus diisi" }
    }

    if (amount <= 0) {
      return { success: false, error: "Jumlah biaya harus lebih dari 0" }
    }

    await sql(
      `UPDATE vehicle_additional_costs 
       SET cost_type = ?, description = ?, amount = ?, cost_date = ?, 
           receipt_number = ?, supplier_vendor = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [costType, description, amount, costDate, receiptNumber || null, supplierVendor || null, notes || null, id],
    )

    revalidatePath("/vehicles")
    return { success: true, message: "Tambahan biaya berhasil diperbarui" }
  } catch (error) {
    console.error("Error updating vehicle additional cost:", error)
    return { success: false, error: "Gagal memperbarui tambahan biaya" }
  }
}

export async function deleteVehicleAdditionalCost(id: number) {
  try {
    await requireAuth()

    await sql(`DELETE FROM vehicle_additional_costs WHERE id = ?`, [id])

    revalidatePath("/vehicles")
    return { success: true, message: "Tambahan biaya berhasil dihapus" }
  } catch (error) {
    console.error("Error deleting vehicle additional cost:", error)
    return { success: false, error: "Gagal menghapus tambahan biaya" }
  }
}

export async function getVehicleTotalCosts(vehicleId: number) {
  try {
    await requireAuth()

    const result = await sql(
      `SELECT 
         v.purchase_price,
         v.selling_price,
         v.total_additional_costs,
         (v.purchase_price + COALESCE(v.total_additional_costs, 0)) as total_cost,
         (v.selling_price - (v.purchase_price + COALESCE(v.total_additional_costs, 0))) as potential_profit
       FROM vehicles v 
       WHERE v.id = ?`,
      [vehicleId],
    )

    return {
      success: true,
      data: result[0] || null,
    }
  } catch (error) {
    console.error("Error calculating vehicle total costs:", error)
    return {
      success: false,
      error: "Gagal menghitung total biaya kendaraan",
      data: null,
    }
  }
}
