"use server"

import { sql } from "@/lib/db"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

export async function createJournalEntry(formData: FormData) {
  try {
    await requireAuth()

    const entryDate = formData.get("entry_date") as string
    const description = formData.get("description") as string
    const referenceType = formData.get("reference_type") as string
    const referenceId = formData.get("reference_id") as string
    const totalAmount = formData.get("total_amount") as string
    const file = formData.get("file") as File

    if (!entryDate || !description) {
      return { success: false, error: "Entry date and description are required" }
    }

    // Generate entry number
    const year = new Date(entryDate).getFullYear()
    const month = String(new Date(entryDate).getMonth() + 1).padStart(2, "0")
    const prefix = `JE-${year}-${month}`

    const lastEntry = await sql(
      `SELECT entry_number FROM journal_entries 
       WHERE entry_number LIKE ? 
       ORDER BY entry_number DESC LIMIT 1`,
      [`${prefix}%`],
    )

    let nextNumber = 1
    if (lastEntry.length > 0) {
      const lastNumber = lastEntry[0].entry_number.split("-").pop()
      nextNumber = Number.parseInt(lastNumber) + 1
    }

    const entryNumber = `${prefix}-${String(nextNumber).padStart(3, "0")}`

    // Handle file upload
    let fileUrl = null
    let fileName = null
    let fileSize = null

    if (file && file.size > 0) {
      // Create uploads directory if it doesn't exist
      const uploadsDir = join(process.cwd(), "public", "uploads", "journal")
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }

      // Generate unique filename
      const timestamp = Date.now()
      const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
      const uniqueFileName = `${timestamp}-${originalName}`
      const filePath = join(uploadsDir, uniqueFileName)

      // Save file
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(filePath, buffer)

      fileUrl = `/uploads/journal/${uniqueFileName}`
      fileName = file.name
      fileSize = file.size
    }

    // Insert journal entry
    await sql(
      `INSERT INTO journal_entries 
       (entry_number, entry_date, description, reference_type, reference_id, total_amount, file_url, file_name, file_size) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        entryNumber,
        entryDate,
        description,
        referenceType === "none" ? null : referenceType,
        referenceId || null,
        Number.parseFloat(totalAmount) || 0,
        fileUrl,
        fileName,
        fileSize,
      ],
    )

    revalidatePath("/journal")
    return { success: true, message: `Journal entry ${entryNumber} created successfully` }
  } catch (error) {
    console.error("Error creating journal entry:", error)
    return { success: false, error: "Failed to create journal entry" }
  }
}

export async function updateJournalEntry(id: number, formData: FormData) {
  try {
    await requireAuth()

    const entryDate = formData.get("entry_date") as string
    const description = formData.get("description") as string
    const referenceType = formData.get("reference_type") as string
    const referenceId = formData.get("reference_id") as string
    const totalAmount = formData.get("total_amount") as string
    const file = formData.get("file") as File

    if (!entryDate || !description) {
      return { success: false, error: "Entry date and description are required" }
    }

    // Get existing entry
    const existingEntry = await sql(`SELECT * FROM journal_entries WHERE id = ?`, [id])
    if (existingEntry.length === 0) {
      return { success: false, error: "Journal entry not found" }
    }

    let fileUrl = existingEntry[0].file_url
    let fileName = existingEntry[0].file_name
    let fileSize = existingEntry[0].file_size

    // Handle file upload if new file provided
    if (file && file.size > 0) {
      // Create uploads directory if it doesn't exist
      const uploadsDir = join(process.cwd(), "public", "uploads", "journal")
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }

      // Generate unique filename
      const timestamp = Date.now()
      const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
      const uniqueFileName = `${timestamp}-${originalName}`
      const filePath = join(uploadsDir, uniqueFileName)

      // Save file
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(filePath, buffer)

      fileUrl = `/uploads/journal/${uniqueFileName}`
      fileName = file.name
      fileSize = file.size
    }

    // Update journal entry
    await sql(
      `UPDATE journal_entries 
       SET entry_date = ?, description = ?, reference_type = ?, reference_id = ?, 
           total_amount = ?, file_url = ?, file_name = ?, file_size = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        entryDate,
        description,
        referenceType === "none" ? null : referenceType,
        referenceId || null,
        Number.parseFloat(totalAmount) || 0,
        fileUrl,
        fileName,
        fileSize,
        id,
      ],
    )

    revalidatePath("/journal")
    return { success: true, message: "Journal entry updated successfully" }
  } catch (error) {
    console.error("Error updating journal entry:", error)
    return { success: false, error: "Failed to update journal entry" }
  }
}

export async function deleteJournalEntry(id: number) {
  try {
    await requireAuth()

    await sql(`DELETE FROM journal_entries WHERE id = ?`, [id])

    revalidatePath("/journal")
    return { success: true, message: "Journal entry deleted successfully" }
  } catch (error) {
    console.error("Error deleting journal entry:", error)
    return { success: false, error: "Failed to delete journal entry" }
  }
}

export async function getJournalEntries(searchParams?: {
  search?: string
  type?: string
  dateFrom?: string
  dateTo?: string
}) {
  try {
    await requireAuth()

    let query = `
      SELECT id, entry_number, entry_date, description, reference_type, reference_id, 
             total_amount, file_url, file_name, file_size, created_at, updated_at
      FROM journal_entries 
      WHERE 1=1
    `
    const params: any[] = []

    if (searchParams?.search) {
      query += ` AND (entry_number LIKE ? OR description LIKE ?)`
      params.push(`%${searchParams.search}%`, `%${searchParams.search}%`)
    }

    if (searchParams?.type && searchParams.type !== "all") {
      query += ` AND reference_type = ?`
      params.push(searchParams.type)
    }

    if (searchParams?.dateFrom) {
      query += ` AND entry_date >= ?`
      params.push(searchParams.dateFrom)
    }

    if (searchParams?.dateTo) {
      query += ` AND entry_date <= ?`
      params.push(searchParams.dateTo)
    }

    query += ` ORDER BY entry_date DESC, created_at DESC`

    const entries = await sql(query, params)

    return {
      success: true,
      data: entries,
    }
  } catch (error) {
    console.error("Error fetching journal entries:", error)
    return { success: false, error: "Failed to fetch journal entries", data: [] }
  }
}

export async function getJournalEntry(id: number) {
  try {
    await requireAuth()

    const entry = await sql(`SELECT * FROM journal_entries WHERE id = ?`, [id])

    if (entry.length === 0) {
      return { success: false, error: "Journal entry not found" }
    }

    return {
      success: true,
      data: entry[0],
    }
  } catch (error) {
    console.error("Error fetching journal entry:", error)
    return { success: false, error: "Failed to fetch journal entry" }
  }
}
