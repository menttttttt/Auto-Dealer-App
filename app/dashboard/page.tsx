import { requireAuth } from "@/lib/session"
import { getVehiclesWithFallback, getJournalEntriesWithFallback, getSalesWithFallback } from "@/lib/db"
import { DashboardStats } from "@/components/dashboard-stats"
import { RecentTransactions } from "@/components/recent-transactions"
import { QuickActions } from "@/components/quick-actions"
import { RecentSales } from "@/components/recent-sales"

export default async function DashboardPage() {
  const user = await requireAuth()

  const [vehicles, journalEntries, sales] = await Promise.all([
    getVehiclesWithFallback(),
    getJournalEntriesWithFallback(10),
    getSalesWithFallback(),
  ])

  const stats = {
    totalVehicles: vehicles.length,
    availableVehicles: vehicles.filter((v) => v.status === "available").length,
    soldVehicles: vehicles.filter((v) => v.status === "sold").length,
    monthlyRevenue: sales.reduce((sum, sale) => {
      const salePrice = typeof sale.sale_price === "string" ? Number.parseFloat(sale.sale_price) : sale.sale_price || 0
      return sum + salePrice
    }, 0),
    totalSales: sales.reduce((sum, sale) => {
      const salePrice = typeof sale.sale_price === "string" ? Number.parseFloat(sale.sale_price) : sale.sale_price || 0
      return sum + salePrice
    }, 0),
    totalProfit: sales.reduce((sum, sale) => {
      const vehicle = vehicles.find((v) => v.id === sale.vehicle_id)
      if (!vehicle) return sum

      const purchasePrice =
        typeof vehicle.purchase_price === "string"
          ? Number.parseFloat(vehicle.purchase_price)
          : vehicle.purchase_price || 0

      const additionalCosts =
        typeof vehicle.total_additional_costs === "string"
          ? Number.parseFloat(vehicle.total_additional_costs)
          : vehicle.total_additional_costs || 0

      const salePrice = typeof sale.sale_price === "string" ? Number.parseFloat(sale.sale_price) : sale.sale_price || 0

      const totalCost = purchasePrice + additionalCosts
      return sum + (salePrice - totalCost)
    }, 0),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Selamat datang kembali, {user.full_name}</p>
      </div>

      <DashboardStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RecentTransactions transactions={journalEntries} />
          <RecentSales sales={sales} />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  )
}
