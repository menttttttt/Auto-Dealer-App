"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createSTNK, updateSTNK } from "@/app/actions/stnk"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface STNK {
  id?: number
  vehicle_id: number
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

interface STNKFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  stnk?: STNK | null
  vehicles: Vehicle[]
  onSuccess?: () => void
}

export function STNKForm({ open, onOpenChange, stnk, vehicles, onSuccess }: STNKFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const isEdit = !!stnk

  // State for form fields
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(stnk?.vehicle_id?.toString() || "")
  const [ownerName, setOwnerName] = useState(stnk?.owner_name || "")
  const [expirationDate, setExpirationDate] = useState(stnk?.expiration_date || new Date().toISOString().split("T")[0])
  const [annualTaxAmount, setAnnualTaxAmount] = useState<number | string>(stnk?.annual_tax_amount || "")
  const [notes, setNotes] = useState(stnk?.notes || "")

  useEffect(() => {
    if (stnk) {
      setSelectedVehicleId(stnk.vehicle_id.toString())
      setOwnerName(stnk.owner_name)
      setExpirationDate(stnk.expiration_date)
      setAnnualTaxAmount(stnk.annual_tax_amount)
      setNotes(stnk.notes || "")
    } else {
      // Reset form when adding new
      setSelectedVehicleId("")
      setOwnerName("")
      setExpirationDate(new Date().toISOString().split("T")[0])
      setAnnualTaxAmount("")
      setNotes("")
    }
  }, [stnk, open]) // Reset when dialog opens or stnk prop changes

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    const formData = new FormData(event.currentTarget)
    formData.set("vehicle_id", selectedVehicleId)
    formData.set("owner_name", ownerName)
    formData.set("expiration_date", expirationDate)
    formData.set("annual_tax_amount", annualTaxAmount.toString())
    formData.set("notes", notes)

    try {
      let result
      if (isEdit) {
        result = await updateSTNK(stnk!.id!, formData)
      } else {
        result = await createSTNK(formData)
      }

      if (result.success) {
        toast.success(result.message)
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Data STNK" : "Tambah STNK Baru"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Perbarui informasi STNK kendaraan." : "Masukkan detail STNK kendaraan baru."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vehicle_id">Kendaraan *</Label>
            <Select name="vehicle_id" value={selectedVehicleId} onValueChange={setSelectedVehicleId} required>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kendaraan" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                    {`${vehicle.license_plate} - ${vehicle.make} ${vehicle.model}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="owner_name">Nama Pemilik *</Label>
            <Input
              id="owner_name"
              name="owner_name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Nama pemilik STNK"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expiration_date">Tgl. Habis Berlaku *</Label>
              <Input
                id="expiration_date"
                name="expiration_date"
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="annual_tax_amount">Pajak Tahunan *</Label>
              <Input
                id="annual_tax_amount"
                name="annual_tax_amount"
                type="number"
                step="0.01"
                value={annualTaxAmount}
                onChange={(e) => setAnnualTaxAmount(e.target.value)}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Catatan</Label>
            <Textarea
              id="notes"
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan tambahan tentang STNK..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Batal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEdit ? "Memperbarui..." : "Menyimpan..."}
                </>
              ) : (
                <>{isEdit ? "Perbarui" : "Simpan"}</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
