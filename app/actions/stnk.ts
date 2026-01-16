"use server"

import { sql } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { requireAuth } from "@/lib/session"

export async function createSTNK(formData: FormData) {
  try {
    await requireAuth()

    const vehicle_id = Number.parseInt(formData.get("vehicle_id") as string)
    const owner_name = formData.get("owner_name") as string
    const expiration_date = formData.get("expiration_date") as string
    const annual_tax_amount = Number.parseFloat(formData.get("annual_tax_amount") as string)
    const notes = formData.get("notes") as string

    if (!vehicle_id || !owner_name || !expiration_date || !annual_tax_amount) {
      return { success: false, error: "Semua field wajib diisi." }
    }

    await sql(
      `INSERT INTO stnk (vehicle_id, owner_name, expiration_date, annual_tax_amount, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [vehicle_id, owner_name, expiration_date, annual_tax_amount, notes || null],
    )

    revalidatePath("/stnk")
    return { success: true, message: "Data STNK berhasil ditambahkan." }
  } catch (error) {
    console.error("Create STNK error:", error)
    return { success: false, error: "Gagal menambahkan data STNK." }
  }
}

export async function updateSTNK(id: number, formData: FormData) {
  try {
    await requireAuth()

    const vehicle_id = Number.parseInt(formData.get("vehicle_id") as string)
    const owner_name = formData.get("owner_name") as string
    const expiration_date = formData.get("expiration_date") as string
    const annual_tax_amount = Number.parseFloat(formData.get("annual_tax_amount") as string)
    const notes = formData.get("notes") as string

    if (!vehicle_id || !owner_name || !expiration_date || !annual_tax_amount) {
      return { success: false, error: "Semua field wajib diisi." }
    }

    await sql(
      `UPDATE stnk 
       SET vehicle_id = ?, owner_name = ?, expiration_date = ?, annual_tax_amount = ?, notes = ?, updated_at = NOW()
       WHERE id = ?`,
      [vehicle_id, owner_name, expiration_date, annual_tax_amount, notes || null, id],
    )

    revalidatePath("/stnk")
    return { success: true, message: "Data STNK berhasil diperbarui." }
  } catch (error) {
    console.error("Update STNK error:", error)
    return { success: false, error: "Gagal memperbarui data STNK." }
  }
}

export async function deleteSTNK(id: number) {
  try {
    await requireAuth()

    await sql("DELETE FROM stnk WHERE id = ?", [id])
    revalidatePath("/stnk")
    return { success: true, message: "Data STNK berhasil dihapus." }
  } catch (error) {
    console.error("Delete STNK error:", error)
    return { success: false, error: "Gagal menghapus data STNK." }
  }
}
