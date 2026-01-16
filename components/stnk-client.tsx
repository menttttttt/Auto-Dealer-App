"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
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
import { Plus, Edit, Trash2, FileText, Search } from "lucide-react"
import { STNKForm } from "@/components/stnk-form"
import { deleteSTNK } from "@/app/actions/stnk"
import { toast } from "sonner"

interface STNK {
  id: number
  vehicle_id: number
  license_plate: string
  make: string
  model: string
  owner_name: string
  expiration_date: string
  annual_tax_amount: number
  notes?: string
}

interface Vehicle {
  id: number
  license_plate: string
  make: string
  model: string
}

interface STNKClientProps {
  initialSTNKs: STNK[]
  vehicles: Vehicle[]
}

export function STNKClient({ initialSTNKs, vehicles }: STNKClientProps) {
  const [stnks, setStnks] = useState<STNK[]>(initialSTNKs)
  const [showForm, setShowForm] = useState(false)
  const [editingSTNK, setEditingSTNK] = useState<STNK | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; stnk: STNK | null }>({
    open: false,
    stnk: null,
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all") // 'all', 'Aktif', 'Akan Habis', 'Kadaluarsa'

  useEffect(() => {
    setStnks(initialSTNKs)
  }, [initialSTNKs])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getSTNKStatus = (expirationDate: string) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Normalize to start of day
    const expiry = new Date(expirationDate)
    expiry.setHours(0, 0, 0, 0) // Normalize to start of day

    const diffTime = expiry.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) {
      return { status: "Kadaluarsa", color: "bg-red-100 text-red-800" }
    } else if (diffDays <= 60) {
      // Within 60 days
      return { status: "Akan Habis", color: "bg-orange-100 text-orange-800" }
    } else {
      return { status: "Aktif", color: "bg-green-100 text-green-800" }
    }
  }

  const handleSuccess = () => {
    // In a real application, you might re-fetch data or update state
    // For now, we'll rely on revalidatePath in server actions
    // A full refresh might be needed if the data is complex
    window.location.reload() // Simple reload for demonstration
  }

  const handleDelete = async (stnk: STNK) => {
    try {
      const result = await deleteSTNK(stnk.id)
      if (result.success) {
        toast.success(result.message)
        setStnks(stnks.filter((s) => s.id !== stnk.id))
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    }
    setDeleteDialog({ open: false, stnk: null })
  }

  const filteredSTNKs = useMemo(() => {
    let currentStnks = stnks

    // Apply search filter
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase()
      currentStnks = currentStnks.filter(
        (stnk) =>
          stnk.license_plate
            .toLowerCase()
            .includes(lowerCaseSearchTerm) || // <<< Ini adalah baris yang mencari berdasarkan plat nomor
          stnk.make.toLowerCase().includes(lowerCaseSearchTerm) ||
          stnk.model.toLowerCase().includes(lowerCaseSearchTerm) ||
          stnk.owner_name.toLowerCase().includes(lowerCaseSearchTerm) ||
          new Date(stnk.expiration_date).toLocaleDateString("id-ID").toLowerCase().includes(lowerCaseSearchTerm) ||
          stnk.annual_tax_amount.toString().includes(lowerCaseSearchTerm) ||
          stnk.notes?.toLowerCase().includes(lowerCaseSearchTerm),
      )
    }

    // Apply status filter
    if (filterStatus !== "all") {
      currentStnks = currentStnks.filter((stnk) => {
        const { status } = getSTNKStatus(stnk.expiration_date)
        return status === filterStatus
      })
    }

    return currentStnks
  }, [stnks, searchTerm, filterStatus])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Daftar STNK</h2>
          <p className="text-gray-600">Manajemen data STNK kendaraan Anda.</p>
        </div>
        <Button
          onClick={() => {
            setEditingSTNK(null)
            setShowForm(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah STNK Baru
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Cari STNK..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="Aktif">Aktif</SelectItem>
            <SelectItem value="Akan Habis">Akan Habis</SelectItem>
            <SelectItem value="Kadaluarsa">Kadaluarsa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {filteredSTNKs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || filterStatus !== "all" ? "Tidak ada data STNK yang cocok" : "Belum ada data STNK"}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterStatus !== "all"
                  ? "Coba sesuaikan pencarian atau filter Anda."
                  : "Tambahkan data STNK kendaraan Anda di sini."}
              </p>
              {!(searchTerm || filterStatus !== "all") && (
                <Button
                  onClick={() => {
                    setEditingSTNK(null)
                    setShowForm(true)
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah STNK Pertama
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">No. Polisi</TableHead>
                  <TableHead>Merk</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Pemilik</TableHead>
                  <TableHead>Tgl. Habis Berlaku</TableHead>
                  <TableHead className="text-right">Pajak Tahunan</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="w-[100px] text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSTNKs.map((stnk) => {
                  const { status, color } = getSTNKStatus(stnk.expiration_date)
                  return (
                    <TableRow key={stnk.id}>
                      <TableCell className="font-medium">{stnk.license_plate}</TableCell>
                      <TableCell>{stnk.make}</TableCell>
                      <TableCell>{stnk.model}</TableCell>
                      <TableCell>{stnk.owner_name}</TableCell>
                      <TableCell>{new Date(stnk.expiration_date).toLocaleDateString("id-ID")}</TableCell>
                      <TableCell className="text-right">{formatCurrency(stnk.annual_tax_amount)}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={color}>{status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingSTNK(stnk)
                              setShowForm(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setDeleteDialog({ open: true, stnk })}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Hapus</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <STNKForm
        open={showForm}
        onOpenChange={setShowForm}
        stnk={editingSTNK}
        vehicles={vehicles}
        onSuccess={handleSuccess}
      />

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, stnk: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data STNK</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data STNK untuk kendaraan "{deleteDialog.stnk?.license_plate}" milik "
              {deleteDialog.stnk?.owner_name}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.stnk && handleDelete(deleteDialog.stnk)}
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
