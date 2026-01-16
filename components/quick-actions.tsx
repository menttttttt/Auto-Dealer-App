import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Car, BarChart3, Users } from "lucide-react"

const actions = [
  {
    id: "journal",
    title: "Jurnal Baru",
    description: "Buat entri jurnal baru",
    href: "/journal",
    icon: BookOpen,
    color: "text-blue-600",
  },
  {
    id: "vehicles",
    title: "Kendaraan",
    description: "Kelola inventori kendaraan",
    href: "/vehicles",
    icon: Car,
    color: "text-green-600",
  },
  {
    id: "reports",
    title: "Laporan",
    description: "Lihat laporan keuangan",
    href: "/reports",
    icon: BarChart3,
    color: "text-purple-600",
  },
  {
    id: "customers",
    title: "Pelanggan",
    description: "Kelola data pelanggan",
    href: "/customers",
    icon: Users,
    color: "text-orange-600",
  },
]

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aksi Cepat</CardTitle>
        <CardDescription>Akses fitur yang sering digunakan</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {actions.map((action) => (
            <Link key={action.id} href={action.href} className="block">
              <Button
                variant="outline"
                className="w-full h-auto p-4 flex items-center gap-3 hover:bg-accent hover:scale-[1.02] transition-all duration-200 justify-start bg-transparent"
              >
                <action.icon className={`h-5 w-5 ${action.color}`} />
                <div className="text-left">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-sm text-muted-foreground">{action.description}</div>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
