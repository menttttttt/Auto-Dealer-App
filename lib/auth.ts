import bcrypt from "bcryptjs"
import { sql } from "./db"

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword)
}

export async function authenticateUser(username: string, password: string) {
  try {
    // Demo fallback when no database is available
    if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
      if (username === "GlobalAuto" && password === "Global0000") {
        return {
          id: 1,
          username: "GlobalAuto",
          email: "admin@globalauto.com",
          full_name: "Global Auto Administrator",
          role: "admin",
          is_active: true,
          created_at: new Date().toISOString(),
        }
      }
      return null
    }

    const users = await sql("SELECT * FROM users WHERE username = ? AND is_active = true", [username])
    const user = users[0]

    if (!user) {
      return null
    }

    const isValid = await verifyPassword(password, user.password_hash)
    if (!isValid) {
      return null
    }

    // Return user without password
    const { password_hash, ...userWithoutPassword } = user
    return userWithoutPassword
  } catch (error) {
    console.error("Authentication error:", error)

    // Fallback to demo login on any database error
    if (username === "GlobalAuto" && password === "Global0000") {
      return {
        id: 1,
        username: "GlobalAuto",
        email: "admin@globalauto.com",
        full_name: "Global Auto Administrator",
        role: "admin",
        is_active: true,
        created_at: new Date().toISOString(),
      }
    }

    return null
  }
}

export async function createUser(userData: {
  username: string
  email: string
  password: string
  fullName: string
  role?: string
}) {
  try {
    const hashedPassword = await hashPassword(userData.password)

    const users = await sql(
      `
      INSERT INTO users (username, email, password_hash, full_name, role)
      VALUES (?, ?, ?, ?, ?)
    `,
      [userData.username, userData.email, hashedPassword, userData.fullName, userData.role || "user"],
    )

    return users
  } catch (error) {
    console.error("Create user error:", error)
    throw error
  }
}
