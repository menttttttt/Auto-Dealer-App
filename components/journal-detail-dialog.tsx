"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarIcon, FileTextIcon, DollarSignIcon, TagIcon, HashIcon, Download, Eye } from "lucide-react"
import { format } from "date-fns"

interface JournalDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry: any
}

export function JournalDetailDialog({ open, onOpenChange, entry }: JournalDetailDialogProps) {
  if (!entry) return null

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getReferenceTypeColor = (type: string) => {
    switch (type) {
      case "sale":
        return "bg-green-100 text-green-800"
      case "purchase":
        return "bg-blue-100 text-blue-800"
      case "expense":
        return "bg-red-100 text-red-800"
      case "income":
        return "bg-emerald-100 text-emerald-800"
      case "adjustment":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileTextIcon className="h-5 w-5" />
            Journal Entry Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span>{entry.entry_number}</span>
                {entry.reference_type && (
                  <Badge className={getReferenceTypeColor(entry.reference_type)}>
                    {entry.reference_type.charAt(0).toUpperCase() + entry.reference_type.slice(1)}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Entry Date:</span>
                  <span className="text-sm">{format(new Date(entry.entry_date), "PPP")}</span>
                </div>

                {entry.total_amount > 0 && (
                  <div className="flex items-center gap-2">
                    <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Amount:</span>
                    <span className="text-sm font-semibold">{formatCurrency(entry.total_amount)}</span>
                  </div>
                )}

                {entry.reference_id && (
                  <div className="flex items-center gap-2">
                    <HashIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Reference ID:</span>
                    <span className="text-sm">{entry.reference_id}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <TagIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Created:</span>
                  <span className="text-sm">{format(new Date(entry.created_at), "PPp")}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{entry.description}</p>
            </CardContent>
          </Card>

          {/* File Attachment */}
          {entry.file_url && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Attached Document</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileTextIcon className="h-8 w-8 text-red-500" />
                    <div>
                      <p className="font-medium text-sm">{entry.file_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {entry.file_size ? `${(entry.file_size / 1024 / 1024).toFixed(2)} MB` : "Unknown size"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => window.open(entry.file_url, "_blank")}>
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const link = document.createElement("a")
                        link.href = entry.file_url
                        link.download = entry.file_name
                        link.click()
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Created At:</span>
                  <p className="text-muted-foreground">{format(new Date(entry.created_at), "PPpp")}</p>
                </div>
                <div>
                  <span className="font-medium">Last Updated:</span>
                  <p className="text-muted-foreground">{format(new Date(entry.updated_at), "PPpp")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
