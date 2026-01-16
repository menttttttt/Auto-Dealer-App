import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { getSession } from "@/lib/session"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AutoDealer Pro - Sistem Akuntansi Showroom",
  description: "Sistem akuntansi lengkap untuk showroom mobil",
  generator: "v0.dev",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  return (
    <html lang="id">
      <body className={inter.className}>
        {session ? (
          <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header user={session} />
              <main className="flex-1 overflow-auto">
                <div className="p-8 max-w-7xl mx-auto">{children}</div>
              </main>
            </div>
          </div>
        ) : (
          children
        )}
        <Toaster />
      </body>
    </html>
  )
}
