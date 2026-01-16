"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { createSale } from "@/app/actions/sales"
import { toast } from "sonner"
import { Car, User, DollarSign, Calendar, Loader2 } from "lucide-react"

interface Vehicle {
  id: number
  make: string
  model: string
  year: number
  color?: string
  vin?: string
  license_plate?: string
  purchase_price: number
  selling_price: number
  status: string
  image_url?: string
}

interface Customer {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
}

interface SaleFormProps {
  vehicle?: Vehicle | null
  customers: Customer[]
  onSuccess?: () => void
  onCancel?: () => void
}

export function SaleForm({ vehicle, customers, onSuccess, onCancel }: SaleFormProps) {
  const [loading, setLoading] = useState(false)
  const [actualSalePrice, setActualSalePrice] = useState(vehicle?.selling_price || 0)
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cash")

  if (!vehicle) {
    return null
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!selectedCustomer) {
      toast.error("Silakan pilih pelanggan")
      return
    }

    if (actualSalePrice <= 0) {
      toast.error("Harga jual harus lebih dari 0")
      return
    }

    setLoading(true)

    try {
      const formData = new FormData(e.currentTarget)

      // Ensure all required fields are set according to database schema
      formData.set("customer_id", selectedCustomer)
      formData.set("vehicle_id", vehicle.id.toString())
      formData.set("sale_price", actualSalePrice.toString())
      formData.set("payment_method", paymentMethod)

      console.log("Submitting sale with data:", {
        customer_id: selectedCustomer,
        vehicle_id: vehicle.id,
        sale_price: actualSalePrice,
        payment_method: paymentMethod,
      })

      const result = await createSale(formData)

      console.log("Sale result:", result)

      if (result.success) {
        toast.success("Kendaraan berhasil dijual!")
        onSuccess?.()
      } else {
        toast.error(result.error || "Terjadi kesalahan saat menjual kendaraan")
        console.error("Sale error:", result.error)
      }
    } catch (error) {
      console.error("Sale submission error:", error)
      toast.error("Terjadi kesalahan sistem: " + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const profit = actualSalePrice - vehicle.purchase_price

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Jual Kendaraan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Vehicle Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Car className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold">Informasi Kendaraan</h3>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Kendaraan:</span>
                <span>
                  {vehicle.make} {vehicle.model} ({vehicle.year})
                </span>
              </div>
              {vehicle.color && (
                <div className="flex justify-between">
                  <span className="font-medium">Warna:</span>
                  <span>{vehicle.color}</span>
                </div>
              )}
              {vehicle.license_plate && (
                <div className="flex justify-between">
                  <span className="font-medium">Plat Nomor:</span>
                  <span>{vehicle.license_plate}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-medium">Harga Beli:</span>
                <span>{formatCurrency(vehicle.purchase_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Harga Jual (Standar):</span>
                <span>{formatCurrency(vehicle.selling_price)}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Sale Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-semibold">Detail Penjualan</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer_id">Pelanggan *</Label>
                <Select name="customer_id" value={selectedCustomer} onValueChange={setSelectedCustomer} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih pelanggan" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id.toString()}>
                        {customer.name}
                        {customer.phone && ` - ${customer.phone}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sale_date">Tanggal Jual *</Label>
                <Input
                  id="sale_date"
                  name="sale_date"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sale_price">Harga Jual Aktual *</Label>
                <Input
                  id="sale_price"
                  name="sale_price"
                  type="number"
                  step="1000"
                  value={actualSalePrice}
                  onChange={(e) => setActualSalePrice(Number(e.target.value))}
                  placeholder="0"
                  required
                />
                <p className="text-xs text-gray-500">Harga jual sebenarnya yang disepakati dengan pelanggan</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Metode Pembayaran *</Label>
                <Select name="payment_method" value={paymentMethod} onValueChange={setPaymentMethod} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih metode pembayaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Tunai</SelectItem>
                    <SelectItem value="financing">Kredit</SelectItem>
                    <SelectItem value="trade">Tukar Tambah</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">Catatan</Label>
                <Textarea id="notes" name="notes" placeholder="Catatan tambahan untuk penjualan ini..." rows={3} />
              </div>
            </div>
          </div>

          <Separator />

          {/* Profit Calculation */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <h3 className="text-lg font-semibold">Ringkasan Keuntungan</h3>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Harga Beli:</span>
                <span>{formatCurrency(vehicle.purchase_price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Harga Jual Aktual:</span>
                <span className="font-semibold">{formatCurrency(actualSalePrice)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Keuntungan:</span>
                <span className={profit >= 0 ? "text-green-600" : "text-red-600"}>{formatCurrency(profit)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Margin:</span>
                <span>{actualSalePrice > 0 ? ((profit / actualSalePrice) * 100).toFixed(2) : 0}%</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Jual Kendaraan"
              )}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Batal
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
