"use server"

import { authenticateUser } from "@/lib/auth"
import { createSession } from "@/lib/session"
import { redirect } from "next/navigation"

export async function loginAction(formData: FormData) {
  const username = formData.get("username") as string
  const password = formData.get("password") as string

  if (!username || !password) {
    return { success: false, error: "Username dan password harus diisi" }
  }

  try {
    const user = await authenticateUser(username, password)

    if (!user) {
      return { success: false, error: "Username atau password salah" }
    }

    await createSession({
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    })

    return { success: true }
  } catch (error) {
    console.error("Login error:", error)
    return { success: false, error: "Terjadi kesalahan sistem" }
  }
}

export async function logoutAction() {
  const { deleteSession } = await import("@/lib/session")
  await deleteSession()
  redirect("/login")
}
