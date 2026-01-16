import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign } from "lucide-react"

interface Sale {
  id: number
  sale_number: string
  sale_date: string
  sale_price: number
  customer_name: string
  brand: string
  model: string
  year: number
}

interface RecentSalesProps {
  sales: Sale[]
}

export function RecentSales({ sales }: RecentSalesProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-green-600" />
          Penjualan Terbaru
        </CardTitle>
        <CardDescription>{sales.length} penjualan terakhir</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sales.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Belum ada penjualan</p>
          ) : (
            sales.slice(0, 5).map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{sale.sale_number}</span>
                    <Badge className="bg-green-100 text-green-800">Terjual</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {sale.brand} {sale.model} {sale.year} - {sale.customer_name}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(sale.sale_date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-green-600">{formatCurrency(sale.sale_price)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
