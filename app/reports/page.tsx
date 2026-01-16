import { requireAuth } from "@/lib/session"
import { getSalesWithFallback } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Target, PieChart } from "lucide-react"

export default async function ReportsPage() {
  const user = await requireAuth()

  const sales = await getSalesWithFallback()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  // Calculate sales metrics
  const totalSalesAmount = sales.reduce((sum, sale) => sum + Number(sale.sale_price || 0), 0)
  const totalUnits = sales.length
  const averageSalePrice = totalUnits > 0 ? totalSalesAmount / totalUnits : 0

  // Calculate profit (assuming we have vehicle purchase price data)
  const totalProfit = sales.reduce((sum, sale) => {
    // This would need vehicle data to calculate actual profit
    // For now, assume 10% profit margin
    return sum + Number(sale.sale_price || 0) * 0.1
  }, 0)

  const profitMargin = totalSalesAmount > 0 ? (totalProfit / totalSalesAmount) * 100 : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Laporan Penjualan</h1>
        <p className="text-muted-foreground">Ringkasan performa penjualan showroom</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Penjualan</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalSalesAmount)}</div>
            <p className="text-xs text-muted-foreground">{totalUnits} unit terjual</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Harga</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(averageSalePrice)}</div>
            <p className="text-xs text-muted-foreground">Per unit</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estimasi Keuntungan</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalProfit)}</div>
            <p className="text-xs text-muted-foreground">Profit kotor</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margin</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{profitMargin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Profit margin</p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Details */}
      {sales.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Detail Penjualan
            </CardTitle>
            <CardDescription>Riwayat penjualan kendaraan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium">{sale.sale_number}</div>
                    <div className="text-sm text-gray-600">
                      {sale.brand} {sale.model} {sale.year} - {sale.customer_name}
                    </div>
                    <div className="text-xs text-gray-500">{new Date(sale.sale_date).toLocaleDateString("id-ID")}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-green-600">{formatCurrency(sale.sale_price)}</div>
                    <div className="text-sm text-gray-500">DP: {formatCurrency(sale.down_payment || 0)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {sales.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada penjualan</h3>
            <p className="text-gray-500">Data penjualan akan muncul setelah ada transaksi</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
