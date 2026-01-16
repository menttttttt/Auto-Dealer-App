"use client"

import { useState } from "react"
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
import { createCustomer, updateCustomer } from "@/app/actions/customers"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface Customer {
  id?: number
  name: string
  email?: string
  phone?: string
  address?: string
}

interface CustomerFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer?: Customer
  onSuccess?: () => void
}

export function CustomerForm({ open, onOpenChange, customer, onSuccess }: CustomerFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const isEdit = !!customer

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)

    try {
      const result = isEdit ? await updateCustomer(customer.id!, formData) : await createCustomer(formData)

      if (result.success) {
        toast({
          title: "Berhasil",
          description: isEdit ? "Pelanggan berhasil diupdate" : "Pelanggan berhasil ditambahkan",
        })
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Terjadi kesalahan sistem",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Pelanggan" : "Tambah Pelanggan Baru"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update informasi pelanggan" : "Masukkan informasi pelanggan baru"}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nama Lengkap *</Label>
            <Input id="name" name="name" defaultValue={customer?.name} placeholder="John Doe" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={customer?.email} placeholder="john@example.com" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Nomor Telepon</Label>
            <Input id="phone" name="phone" type="tel" defaultValue={customer?.phone} placeholder="081234567890" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Alamat</Label>
            <Textarea
              id="address"
              name="address"
              defaultValue={customer?.address}
              placeholder="Jl. Sudirman No. 123, Jakarta"
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEdit ? "Mengupdate..." : "Menambahkan..."}
                </>
              ) : (
                <>{isEdit ? "Update" : "Tambah"}</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
