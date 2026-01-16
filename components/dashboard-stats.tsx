"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Car, TrendingUp, DollarSign, Target, PiggyBank, Eye, EyeOff } from "lucide-react"

interface DashboardStatsProps {
  stats: {
    totalVehicles: number
    availableVehicles: number
    soldVehicles: number
    monthlyRevenue: number
    totalSales: number
    totalProfit: number
  }
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const [showTotalSales, setShowTotalSales] = useState(false)
  const [showProfit, setShowProfit] = useState(false)
  const [showRevenue, setShowRevenue] = useState(false)

  const formatCurrency = (amount: number) => {
    // Handle very large numbers with better formatting
    if (amount >= 1000000000000) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
        notation: "compact",
        compactDisplay: "short",
      }).format(amount)
    }

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatCompactNumber = (num: number) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + "M"
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "Jt"
    }
    return num.toString()
  }

  const getHiddenValue = (length = 8) => {
    return "•".repeat(length)
  }

  const statCards = [
    {
      title: "Total Kendaraan",
      value: stats.totalVehicles,
      subtitle: `${stats.availableVehicles} tersedia`,
      icon: Car,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      isNumber: true,
      isHideable: false,
      isVisible: true,
      toggleVisibility: () => {},
    },
    {
      title: "Penjualan",
      value: stats.soldVehicles,
      subtitle: "Unit terjual",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50",
      isNumber: true,
      isHideable: false,
      isVisible: true,
      toggleVisibility: () => {},
    },
    {
      title: "Total Penjualan",
      value: showTotalSales ? formatCurrency(stats.totalSales) : getHiddenValue(12),
      subtitle: "Nilai penjualan",
      icon: Target,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      isNumber: false,
      isHideable: true,
      isVisible: showTotalSales,
      toggleVisibility: () => setShowTotalSales(!showTotalSales),
    },
    {
      title: "Keuntungan",
      value: showProfit ? formatCurrency(stats.totalProfit) : getHiddenValue(10),
      subtitle: "Profit bersih",
      icon: PiggyBank,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      isNumber: false,
      isHideable: true,
      isVisible: showProfit,
      toggleVisibility: () => setShowProfit(!showProfit),
    },
    {
      title: "Pendapatan",
      value: showRevenue ? formatCurrency(stats.monthlyRevenue) : getHiddenValue(11),
      subtitle: "Total pendapatan",
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      isNumber: false,
      isHideable: true,
      isVisible: showRevenue,
      toggleVisibility: () => setShowRevenue(!showRevenue),
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {statCards.map((stat, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
            <div className="flex items-center gap-2">
              {stat.isHideable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={stat.toggleVisibility}
                  className="h-8 w-8 p-0 hover:bg-gray-100 transition-colors"
                  title={stat.isVisible ? "Sembunyikan" : "Tampilkan"}
                >
                  {stat.isVisible ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              )}
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div
              className={`font-bold text-gray-900 mb-1 ${
                stat.isNumber ? "text-2xl" : "text-lg sm:text-xl lg:text-base xl:text-lg"
              } break-words ${stat.isHideable && !stat.isVisible ? "font-mono tracking-wider text-gray-400" : ""}`}
            >
              {stat.value}
            </div>
            <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
