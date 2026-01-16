"use server"

import { sql } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createCustomer(formData: FormData) {
  try {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const phone = formData.get("phone") as string
    const address = formData.get("address") as string

    if (!name) {
      return { success: false, error: "Nama harus diisi" }
    }

    await sql(
      `INSERT INTO customers (name, email, phone, address)
       VALUES (?, ?, ?, ?)`,
      [name, email || null, phone || null, address || null],
    )

    revalidatePath("/customers")
    return { success: true }
  } catch (error) {
    console.error("Create customer error:", error)
    return { success: false, error: "Gagal menambahkan pelanggan" }
  }
}

export async function updateCustomer(id: number, formData: FormData) {
  try {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const phone = formData.get("phone") as string
    const address = formData.get("address") as string

    if (!name) {
      return { success: false, error: "Nama harus diisi" }
    }

    await sql(
      `UPDATE customers 
       SET name = ?, email = ?, phone = ?, address = ?
       WHERE id = ?`,
      [name, email || null, phone || null, address || null, id],
    )

    revalidatePath("/customers")
    return { success: true }
  } catch (error) {
    console.error("Update customer error:", error)
    return { success: false, error: "Gagal mengupdate pelanggan" }
  }
}

export async function deleteCustomer(id: number) {
  try {
    await sql("DELETE FROM customers WHERE id = ?", [id])
    revalidatePath("/customers")
    return { success: true }
  } catch (error) {
    console.error("Delete customer error:", error)
    return { success: false, error: "Gagal menghapus pelanggan" }
  }
}
