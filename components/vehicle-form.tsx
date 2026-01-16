"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createVehicle, updateVehicle } from "@/app/actions/vehicles"
import { toast } from "sonner"
import { Upload, X, ImageIcon, CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface Vehicle {
  id?: number
  make: string
  model: string
  year: number
  color?: string
  vin?: string
  license_plate?: string
  purchase_price: number
  selling_price: number
  status: "available" | "sold" | "reserved"
  notes?: string
  image_url?: string
  purchase_date?: string // Added purchase_date
}

interface VehicleFormProps {
  vehicle?: Vehicle | null
  onSuccess?: () => void
  onCancel?: () => void
}

export function VehicleForm({ vehicle, onSuccess, onCancel }: VehicleFormProps) {
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(vehicle?.image_url || null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>(
    vehicle?.purchase_date ? new Date(vehicle.purchase_date) : undefined,
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("File harus berupa gambar")
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Ukuran file maksimal 5MB")
        return
      }

      setSelectedFile(file)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setSelectedFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    try {
      // Add image file to form data if selected
      if (selectedFile) {
        formData.append("image", selectedFile)
      }
      // Add purchase_date to form data
      if (purchaseDate) {
        formData.append("purchase_date", format(purchaseDate, "yyyy-MM-dd"))
      } else {
        formData.append("purchase_date", "") // Send empty string if no date selected
      }

      let result
      if (vehicle?.id) {
        result = await updateVehicle(vehicle.id, formData)
      } else {
        result = await createVehicle(formData)
      }

      if (result.success) {
        toast.success(vehicle ? "Kendaraan berhasil diperbarui!" : "Kendaraan berhasil ditambahkan!")
        onSuccess?.()
      } else {
        toast.error(result.error || "Terjadi kesalahan")
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{vehicle ? "Edit Kendaraan" : "Tambah Kendaraan Baru"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-4">
            <Label>Foto Kendaraan</Label>
            <div className="flex flex-col items-center space-y-4">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full max-w-md h-48 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={removeImage}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="w-full max-w-md h-48 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center">
                  <ImageIcon className="h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Belum ada foto</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-2 h-4 w-4" />
                  {imagePreview ? "Ganti Foto" : "Upload Foto"}
                </Button>
                {imagePreview && (
                  <Button type="button" variant="outline" onClick={removeImage}>
                    <X className="mr-2 h-4 w-4" />
                    Hapus
                  </Button>
                )}
              </div>

              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
              <p className="text-xs text-gray-500">Format: JPG, PNG, GIF. Maksimal 5MB</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="make">Merek *</Label>
              <Input
                id="make"
                name="make"
                defaultValue={vehicle?.make || ""}
                placeholder="Toyota, Honda, dll"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model *</Label>
              <Input
                id="model"
                name="model"
                defaultValue={vehicle?.model || ""}
                placeholder="Avanza, Civic, dll"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Tahun *</Label>
              <Input
                id="year"
                name="year"
                type="number"
                min="1900"
                max="2030"
                defaultValue={vehicle?.year || new Date().getFullYear()}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Warna</Label>
              <Input id="color" name="color" defaultValue={vehicle?.color || ""} placeholder="Putih, Hitam, dll" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vin">VIN</Label>
              <Input
                id="vin"
                name="vin"
                defaultValue={vehicle?.vin || ""}
                placeholder="Vehicle Identification Number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="license_plate">Plat Nomor</Label>
              <Input
                id="license_plate"
                name="license_plate"
                defaultValue={vehicle?.license_plate || ""}
                placeholder="B 1234 ABC"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purchase_price">Harga Beli *</Label>
              <Input
                id="purchase_price"
                name="purchase_price"
                type="number"
                step="0.01"
                defaultValue={vehicle?.purchase_price || ""}
                placeholder="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="selling_price">Harga Jual *</Label>
              <Input
                id="selling_price"
                name="selling_price"
                type="number"
                step="0.01"
                defaultValue={vehicle?.selling_price || ""}
                placeholder="0"
                required
              />
            </div>

            {/* New: Purchase Date */}
            <div className="space-y-2">
              <Label htmlFor="purchase_date">Tanggal Pembelian</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !purchaseDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {purchaseDate ? format(purchaseDate, "PPP") : <span>Pilih tanggal</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={purchaseDate} onSelect={setPurchaseDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select name="status" defaultValue={vehicle?.status || "available"}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Tersedia</SelectItem>
                <SelectItem value="sold">Terjual</SelectItem>
                <SelectItem value="reserved">Dipesan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Catatan</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={vehicle?.notes || ""}
              placeholder="Catatan tambahan tentang kendaraan"
              rows={3}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Menyimpan..." : vehicle ? "Perbarui" : "Simpan"}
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
