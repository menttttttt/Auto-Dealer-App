"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  getVehicleAdditionalCosts,
  createVehicleAdditionalCost,
  updateVehicleAdditionalCost,
  deleteVehicleAdditionalCost,
  getVehicleTotalCosts,
} from "@/app/actions/vehicle-costs"
import { toast } from "sonner"
import { Plus, Edit, Trash2, Receipt, Wrench, Palette, Car, DollarSign, Calculator } from "lucide-react"

interface AdditionalCost {
  id: number
  vehicle_id: number
  cost_type: string
  description: string
  amount: number
  cost_date: string
  receipt_number?: string
  supplier_vendor?: string
  notes?: string
  created_at: string
  updated_at: string
}

interface VehicleCostSummary {
  purchase_price: number
  selling_price: number
  total_additional_costs: number
  total_cost: number
  potential_profit: number
}

interface VehicleAdditionalCostsProps {
  vehicleId: number
  vehicleName: string
  onCostsChange?: () => void
}

const costTypes = [
  { value: "perbaikan", label: "Perbaikan", icon: Wrench },
  { value: "modifikasi", label: "Modifikasi", icon: Car },
  { value: "detailing", label: "Detailing", icon: Palette },
  { value: "pajak", label: "Pajak & Administrasi", icon: Receipt },
  { value: "transport", label: "Transport", icon: Car },
  { value: "lainnya", label: "Lainnya", icon: DollarSign },
]

export function VehicleAdditionalCosts({ vehicleId, vehicleName, onCostsChange }: VehicleAdditionalCostsProps) {
  const [costs, setCosts] = useState<AdditionalCost[]>([])
  const [costSummary, setCostSummary] = useState<VehicleCostSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCost, setEditingCost] = useState<AdditionalCost | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; cost: AdditionalCost | null }>({
    open: false,
    cost: null,
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [costsResult, summaryResult] = await Promise.all([
        getVehicleAdditionalCosts(vehicleId),
        getVehicleTotalCosts(vehicleId),
      ])

      if (costsResult.success) {
        setCosts(costsResult.data)
      }

      if (summaryResult.success && summaryResult.data) {
        setCostSummary(summaryResult.data)
      }
    } catch (error) {
      toast.error("Gagal memuat data tambahan biaya")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [vehicleId])

  const handleSubmit = async (formData: FormData) => {
    try {
      formData.append("vehicle_id", vehicleId.toString())

      let result
      if (editingCost) {
        result = await updateVehicleAdditionalCost(editingCost.id, formData)
      } else {
        result = await createVehicleAdditionalCost(formData)
      }

      if (result.success) {
        toast.success(result.message)
        setShowForm(false)
        setEditingCost(null)
        // Refresh data lokal tanpa reload page
        await loadData()
        // Notify parent component if needed
        onCostsChange?.()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    }
  }

  const handleEdit = (cost: AdditionalCost) => {
    setEditingCost(cost)
    setShowForm(true)
  }

  const handleDelete = async (cost: AdditionalCost) => {
    try {
      const result = await deleteVehicleAdditionalCost(cost.id)
      if (result.success) {
        toast.success(result.message)
        // Refresh data lokal tanpa reload page
        await loadData()
        onCostsChange?.()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    }
    setDeleteDialog({ open: false, cost: null })
  }

  const getCostTypeInfo = (type: string) => {
    const costType = costTypes.find((ct) => ct.value === type)
    return costType || { value: type, label: type, icon: DollarSign }
  }

  const getCostTypeBadgeColor = (type: string) => {
    switch (type) {
      case "perbaikan":
        return "bg-red-100 text-red-800"
      case "modifikasi":
        return "bg-blue-100 text-blue-800"
      case "detailing":
        return "bg-green-100 text-green-800"
      case "pajak":
        return "bg-yellow-100 text-yellow-800"
      case "transport":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-2">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cost Summary */}
      {costSummary && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Ringkasan Biaya - {vehicleName}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Harga Beli</p>
                <p className="text-lg font-semibold">{formatCurrency(costSummary.purchase_price)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Tambahan Biaya</p>
                <p className="text-lg font-semibold text-orange-600">
                  {formatCurrency(costSummary.total_additional_costs)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Biaya</p>
                <p className="text-lg font-semibold text-red-600">{formatCurrency(costSummary.total_cost)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Harga Jual</p>
                <p className="text-lg font-semibold">{formatCurrency(costSummary.selling_price)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Potensi Keuntungan</p>
                <p
                  className={`text-lg font-semibold ${
                    costSummary.potential_profit >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatCurrency(costSummary.potential_profit)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Tambahan Biaya</h3>
          <p className="text-sm text-gray-600">
            {costs.length} biaya tambahan • Total: {formatCurrency(costs.reduce((sum, cost) => sum + cost.amount, 0))}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingCost(null)
            setShowForm(true)
          }}
          size="sm"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah Biaya
        </Button>
      </div>

      {/* Costs List */}
      <div className="space-y-3">
        {costs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada tambahan biaya</h3>
              <p className="text-gray-500 mb-4">Tambahkan biaya perbaikan, modifikasi, atau biaya lainnya</p>
              <Button
                onClick={() => {
                  setEditingCost(null)
                  setShowForm(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Tambah Biaya Pertama
              </Button>
            </CardContent>
          </Card>
        ) : (
          costs.map((cost) => {
            const costTypeInfo = getCostTypeInfo(cost.cost_type)
            const IconComponent = costTypeInfo.icon

            return (
              <Card key={cost.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <IconComponent className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getCostTypeBadgeColor(cost.cost_type)}>{costTypeInfo.label}</Badge>
                          {cost.cost_date && (
                            <span className="text-sm text-gray-500">
                              {new Date(cost.cost_date).toLocaleDateString("id-ID")}
                            </span>
                          )}
                        </div>
                        <h4 className="font-medium text-gray-900 mb-1">{cost.description}</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          {cost.supplier_vendor && <p>Vendor: {cost.supplier_vendor}</p>}
                          {cost.receipt_number && <p>No. Kwitansi: {cost.receipt_number}</p>}
                          {cost.notes && <p>Catatan: {cost.notes}</p>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <div className="text-right">
                        <p className="text-lg font-semibold text-red-600">{formatCurrency(cost.amount)}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(cost)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => setDeleteDialog({ open: true, cost })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Add/Edit Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCost ? "Edit Tambahan Biaya" : "Tambah Biaya Baru"}</DialogTitle>
          </DialogHeader>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cost_type">Jenis Biaya *</Label>
              <Select name="cost_type" defaultValue={editingCost?.cost_type || ""} required>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis biaya" />
                </SelectTrigger>
                <SelectContent>
                  {costTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi *</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editingCost?.description || ""}
                placeholder="Jelaskan detail biaya..."
                required
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Jumlah Biaya *</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={editingCost?.amount || ""}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost_date">Tanggal</Label>
                <Input
                  id="cost_date"
                  name="cost_date"
                  type="date"
                  defaultValue={editingCost?.cost_date || new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier_vendor">Vendor/Supplier</Label>
              <Input
                id="supplier_vendor"
                name="supplier_vendor"
                defaultValue={editingCost?.supplier_vendor || ""}
                placeholder="Nama vendor atau supplier"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="receipt_number">No. Kwitansi/Invoice</Label>
              <Input
                id="receipt_number"
                name="receipt_number"
                defaultValue={editingCost?.receipt_number || ""}
                placeholder="Nomor kwitansi atau invoice"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue={editingCost?.notes || ""}
                placeholder="Catatan tambahan..."
                rows={2}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                Batal
              </Button>
              <Button type="submit" className="flex-1">
                {editingCost ? "Perbarui" : "Simpan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, cost: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tambahan Biaya</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus biaya "{deleteDialog.cost?.description}"? Tindakan ini tidak dapat
              dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.cost && handleDelete(deleteDialog.cost)}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
