"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { VehicleForm } from "@/components/vehicle-form"
import { SaleForm } from "@/components/sale-form"
import { deleteVehicle, getVehicles } from "@/app/actions/vehicles"
import { toast } from "sonner"
import { Car, Search, Plus, Edit, Trash2, DollarSign, Eye, Filter, BarChart3 } from "lucide-react"
import { VehicleAdditionalCosts } from "@/components/vehicle-additional-costs"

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
  total_additional_costs?: number
  status: string
  image_url?: string
  notes?: string
  created_at: string
  updated_at: string
  actual_sale_price?: number
  sale_date?: string
  buyer_name?: string
  purchase_date?: string // Added purchase_date
}

interface Customer {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
}

interface VehiclesClientProps {
  initialVehicles: Vehicle[]
  customers: Customer[]
}

export function VehiclesClient({ initialVehicles, customers }: VehiclesClientProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles)
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>(initialVehicles)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showForm, setShowForm] = useState(false)
  const [showSaleForm, setShowSaleForm] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [sellingVehicle, setSellingVehicle] = useState<Vehicle | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; vehicle: Vehicle | null }>({
    open: false,
    vehicle: null,
  })

  const formatCurrency = (amount: number | string | null | undefined) => {
    // Handle null, undefined, or invalid values
    const numAmount = typeof amount === "string" ? Number.parseFloat(amount) : amount
    if (!numAmount || isNaN(numAmount)) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(0)
    }

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numAmount)
  }

  // Calculate total cost including additional costs
  const getTotalCost = (vehicle: Vehicle) => {
    const purchasePrice =
      typeof vehicle.purchase_price === "string"
        ? Number.parseFloat(vehicle.purchase_price)
        : vehicle.purchase_price || 0

    const additionalCosts =
      typeof vehicle.total_additional_costs === "string"
        ? Number.parseFloat(vehicle.total_additional_costs)
        : vehicle.total_additional_costs || 0

    return purchasePrice + additionalCosts
  }

  // Calculate potential or actual profit
  const getProfit = (vehicle: Vehicle) => {
    const totalCost = getTotalCost(vehicle)

    if (vehicle.status === "sold" && vehicle.actual_sale_price) {
      const actualSalePrice =
        typeof vehicle.actual_sale_price === "string"
          ? Number.parseFloat(vehicle.actual_sale_price)
          : vehicle.actual_sale_price || 0
      return actualSalePrice - totalCost
    }

    const sellingPrice =
      typeof vehicle.selling_price === "string" ? Number.parseFloat(vehicle.selling_price) : vehicle.selling_price || 0

    return sellingPrice - totalCost
  }

  // Function to refresh vehicles data
  const refreshVehicles = async () => {
    try {
      const result = await getVehicles()
      if (result.success) {
        setVehicles(result.data)
        // Update selected vehicle if it's currently being viewed
        if (selectedVehicle) {
          const updatedVehicle = result.data.find((v: Vehicle) => v.id === selectedVehicle.id)
          if (updatedVehicle) {
            setSelectedVehicle(updatedVehicle)
          }
        }
      }
    } catch (error) {
      console.error("Error refreshing vehicles:", error)
    }
  }

  // Filter vehicles based on search and status
  useEffect(() => {
    let filtered = vehicles

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (vehicle) =>
          vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.license_plate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.vin?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((vehicle) => vehicle.status === statusFilter)
    }

    setFilteredVehicles(filtered)
  }, [vehicles, searchTerm, statusFilter])

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingVehicle(null)
    // Refresh vehicles list
    refreshVehicles()
  }

  const handleSaleSuccess = () => {
    setShowSaleForm(false)
    setSellingVehicle(null)
    // Refresh vehicles list
    refreshVehicles()
  }

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setShowForm(true)
  }

  const handleSell = (vehicle: Vehicle) => {
    setSellingVehicle(vehicle)
    setShowSaleForm(true)
  }

  const handleViewDetails = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle)
    setShowDetailDialog(true)
  }

  const handleDelete = async (vehicle: Vehicle) => {
    try {
      const result = await deleteVehicle(vehicle.id)
      if (result.success) {
        toast.success("Kendaraan berhasil dihapus")
        setVehicles(vehicles.filter((v) => v.id !== vehicle.id))
      } else {
        toast.error(result.error || "Gagal menghapus kendaraan")
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    }
    setDeleteDialog({ open: false, vehicle: null })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "available":
        return <Badge className="bg-green-100 text-green-800">Tersedia</Badge>
      case "sold":
        return <Badge className="bg-red-100 text-red-800">Terjual</Badge>
      case "reserved":
        return <Badge className="bg-yellow-100 text-yellow-800">Dipesan</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const stats = {
    total: vehicles.length,
    available: vehicles.filter((v) => v.status === "available").length,
    sold: vehicles.filter((v) => v.status === "sold").length,
    totalValue: vehicles
      .filter((v) => v.status === "available")
      .reduce((sum, v) => {
        const sellingPrice =
          typeof v.selling_price === "string" ? Number.parseFloat(v.selling_price) : v.selling_price || 0
        return sum + sellingPrice
      }, 0),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Kendaraan</h1>
          <p className="text-gray-600">Kelola inventori kendaraan Anda</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Tambah Kendaraan
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Kendaraan</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Car className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tersedia</p>
                <p className="text-2xl font-bold text-green-600">{stats.available}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Terjual</p>
                <p className="text-2xl font-bold text-red-600">{stats.sold}</p>
              </div>
              <DollarSign className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Nilai Inventori</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Cari berdasarkan merek, model, plat nomor, atau VIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="available">Tersedia</SelectItem>
            <SelectItem value="sold">Terjual</SelectItem>
            <SelectItem value="reserved">Dipesan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => {
          const totalCost = getTotalCost(vehicle)
          const profit = getProfit(vehicle)
          const profitColor = profit >= 0 ? "text-green-600" : "text-red-600"
          const additionalCosts =
            typeof vehicle.total_additional_costs === "string"
              ? Number.parseFloat(vehicle.total_additional_costs)
              : vehicle.total_additional_costs || 0

          return (
            <Card key={vehicle.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-gray-100 relative">
                {vehicle.image_url ? (
                  <img
                    src={vehicle.image_url || "/placeholder.svg"}
                    alt={`${vehicle.make} ${vehicle.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="h-16 w-16 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2">{getStatusBadge(vehicle.status)}</div>
              </div>

              <CardContent className="p-4">
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">
                    {vehicle.make} {vehicle.model}
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Tahun: {vehicle.year}</p>
                    {vehicle.color && <p>Warna: {vehicle.color}</p>}
                    {vehicle.license_plate && <p>Plat: {vehicle.license_plate}</p>}
                    {vehicle.purchase_date && (
                      <p>Tanggal Beli: {new Date(vehicle.purchase_date).toLocaleDateString("id-ID")}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm">
                      <span className="font-medium">Harga Beli:</span> {formatCurrency(vehicle.purchase_price)}
                    </p>
                    {additionalCosts > 0 && (
                      <p className="text-sm text-orange-600">
                        <span className="font-medium">Biaya Tambahan:</span> {formatCurrency(additionalCosts)}
                      </p>
                    )}
                    <p className="text-sm font-medium text-gray-700">
                      <span className="font-medium">Total Biaya:</span> {formatCurrency(totalCost)}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">Harga Jual:</span> {formatCurrency(vehicle.selling_price)}
                    </p>
                    {vehicle.status === "sold" && vehicle.actual_sale_price && (
                      <p className="text-sm text-green-600 font-medium">
                        <span className="font-medium">Harga Jual Aktual:</span>{" "}
                        {formatCurrency(vehicle.actual_sale_price)}
                      </p>
                    )}
                    <p className={`text-sm font-medium ${profitColor}`}>
                      <span className="font-medium">
                        {vehicle.status === "sold" ? "Keuntungan Aktual:" : "Potensi Keuntungan:"}
                      </span>{" "}
                      {formatCurrency(profit)}
                    </p>
                    {vehicle.status === "sold" && vehicle.buyer_name && (
                      <p className="text-xs text-gray-500">Dibeli oleh: {vehicle.buyer_name}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" onClick={() => handleViewDetails(vehicle)} className="flex-1">
                    <Eye className="h-4 w-4 mr-1" />
                    Detail
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(vehicle)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  {vehicle.status === "available" && (
                    <Button variant="outline" size="sm" onClick={() => handleSell(vehicle)} className="text-green-600">
                      <DollarSign className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteDialog({ open: true, vehicle })}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredVehicles.length === 0 && (
        <div className="text-center py-12">
          <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Tidak ada kendaraan ditemukan</h3>
          <p className="text-gray-500">Coba ubah filter pencarian atau tambah kendaraan baru</p>
        </div>
      )}

      {/* Vehicle Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingVehicle ? "Edit Kendaraan" : "Tambah Kendaraan Baru"}</DialogTitle>
          </DialogHeader>
          <VehicleForm
            vehicle={editingVehicle}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false)
              setEditingVehicle(null)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Sale Form Dialog */}
      <Dialog open={showSaleForm} onOpenChange={setShowSaleForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Jual Kendaraan</DialogTitle>
          </DialogHeader>
          <SaleForm
            vehicle={sellingVehicle}
            customers={customers}
            onSuccess={handleSaleSuccess}
            onCancel={() => {
              setShowSaleForm(false)
              setSellingVehicle(null)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Vehicle Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Kendaraan</DialogTitle>
          </DialogHeader>
          {selectedVehicle && (
            <div className="space-y-4">
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                {selectedVehicle.image_url ? (
                  <img
                    src={selectedVehicle.image_url || "/placeholder.svg"}
                    alt={`${selectedVehicle.make} ${selectedVehicle.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Car className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Informasi Dasar</h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Merek:</span> {selectedVehicle.make}
                    </p>
                    <p>
                      <span className="font-medium">Model:</span> {selectedVehicle.model}
                    </p>
                    <p>
                      <span className="font-medium">Tahun:</span> {selectedVehicle.year}
                    </p>
                    {selectedVehicle.color && (
                      <p>
                        <span className="font-medium">Warna:</span> {selectedVehicle.color}
                      </p>
                    )}
                    {selectedVehicle.license_plate && (
                      <p>
                        <span className="font-medium">Plat Nomor:</span> {selectedVehicle.license_plate}
                      </p>
                    )}
                    {selectedVehicle.vin && (
                      <p>
                        <span className="font-medium">VIN:</span> {selectedVehicle.vin}
                      </p>
                    )}
                    {selectedVehicle.purchase_date && (
                      <p>
                        <span className="font-medium">Tanggal Pembelian:</span>{" "}
                        {new Date(selectedVehicle.purchase_date).toLocaleDateString("id-ID")}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Informasi Harga</h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Harga Beli:</span> {formatCurrency(selectedVehicle.purchase_price)}
                    </p>
                    {selectedVehicle.total_additional_costs &&
                      (typeof selectedVehicle.total_additional_costs === "string"
                        ? Number.parseFloat(selectedVehicle.total_additional_costs)
                        : selectedVehicle.total_additional_costs) > 0 && (
                        <p className="text-orange-600">
                          <span className="font-medium">Biaya Tambahan:</span>{" "}
                          {formatCurrency(selectedVehicle.total_additional_costs)}
                        </p>
                      )}
                    <p className="font-medium text-gray-700 border-t pt-2">
                      <span className="font-medium">Total Biaya:</span> {formatCurrency(getTotalCost(selectedVehicle))}
                    </p>
                    <p>
                      <span className="font-medium">Harga Jual (Listed):</span>{" "}
                      {formatCurrency(selectedVehicle.selling_price)}
                    </p>
                    {selectedVehicle.status === "sold" && selectedVehicle.actual_sale_price && (
                      <>
                        <p className="text-green-600 font-medium">
                          <span className="font-medium">Harga Jual Aktual:</span>{" "}
                          {formatCurrency(selectedVehicle.actual_sale_price)}
                        </p>
                        <p
                          className={`font-medium ${getProfit(selectedVehicle) >= 0 ? "text-green-600" : "text-red-600"}`}
                        >
                          <span className="font-medium">Keuntungan Aktual:</span>{" "}
                          {formatCurrency(getProfit(selectedVehicle))}
                        </p>
                        {selectedVehicle.sale_date && (
                          <p>
                            <span className="font-medium">Tanggal Terjual:</span>{" "}
                            {new Date(selectedVehicle.sale_date).toLocaleDateString("id-ID")}
                          </p>
                        )}
                        {selectedVehicle.buyer_name && (
                          <p>
                            <span className="font-medium">Pembeli:</span> {selectedVehicle.buyer_name}
                          </p>
                        )}
                      </>
                    )}
                    {selectedVehicle.status !== "sold" && (
                      <p
                        className={`font-medium ${getProfit(selectedVehicle) >= 0 ? "text-green-600" : "text-red-600"}`}
                      >
                        <span className="font-medium">Potensi Keuntungan:</span>{" "}
                        {formatCurrency(getProfit(selectedVehicle))}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">Status:</span>
                      {getStatusBadge(selectedVehicle.status)}
                    </div>
                  </div>
                </div>
              </div>

              {selectedVehicle.notes && (
                <div>
                  <h4 className="font-semibold mb-2">Catatan</h4>
                  <p className="text-sm text-gray-600">{selectedVehicle.notes}</p>
                </div>
              )}

              {/* Additional Costs Section */}
              <div className="border-t pt-4">
                <VehicleAdditionalCosts
                  vehicleId={selectedVehicle.id}
                  vehicleName={`${selectedVehicle.make} ${selectedVehicle.model} ${selectedVehicle.year}`}
                  onCostsChange={() => {
                    // Refresh vehicles data without closing the dialog
                    refreshVehicles()
                  }}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, vehicle: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kendaraan</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kendaraan{" "}
              <span className="font-semibold">
                {deleteDialog.vehicle?.make} {deleteDialog.vehicle?.model}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.vehicle && handleDelete(deleteDialog.vehicle)}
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
