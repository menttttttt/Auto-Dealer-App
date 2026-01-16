"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PDFUpload } from "./pdf-upload"
import { createJournalEntry, updateJournalEntry } from "@/app/actions/journal"
import { toast } from "sonner"
import { CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface JournalFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: any
  onSuccess?: () => void
}

export function JournalForm({ open, onOpenChange, entry, onSuccess }: JournalFormProps) {
  const [isPending, startTransition] = useTransition()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [date, setDate] = useState<Date>(entry?.entry_date ? new Date(entry.entry_date) : new Date())

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      try {
        // Add the selected file to form data
        if (selectedFile) {
          formData.set("file", selectedFile)
        }

        // Add the date to form data
        formData.set("entry_date", format(date, "yyyy-MM-dd"))

        let result
        if (entry) {
          result = await updateJournalEntry(entry.id, formData)
        } else {
          result = await createJournalEntry(formData)
        }

        if (result.success) {
          toast.success(result.message)
          onOpenChange(false)
          onSuccess?.()
          // Reset form
          setSelectedFile(null)
          setDate(new Date())
        } else {
          toast.error(result.error)
        }
      } catch (error) {
        toast.error("An unexpected error occurred")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{entry ? "Edit Journal Entry" : "Create New Journal Entry"}</DialogTitle>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="entry_date">Entry Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={date} onSelect={(date) => date && setDate(date)} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Enter journal entry description..."
                    defaultValue={entry?.description}
                    required
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reference_type">Reference Type</Label>
                  <Select name="reference_type" defaultValue={entry?.reference_type || "none"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select reference type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="sale">Sale</SelectItem>
                      <SelectItem value="purchase">Purchase</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reference_id">Reference ID</Label>
                  <Input
                    id="reference_id"
                    name="reference_id"
                    type="number"
                    placeholder="Enter reference ID (optional)"
                    defaultValue={entry?.reference_id}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_amount">Total Amount</Label>
                  <Input
                    id="total_amount"
                    name="total_amount"
                    type="number"
                    step="0.01"
                    placeholder="Enter total amount"
                    defaultValue={entry?.total_amount}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Right Column - File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Document Upload</CardTitle>
              </CardHeader>
              <CardContent>
                <PDFUpload
                  onFileSelect={setSelectedFile}
                  existingFile={
                    entry?.file_url
                      ? {
                          url: entry.file_url,
                          name: entry.file_name,
                          size: entry.file_size,
                        }
                      : undefined
                  }
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {entry ? "Update Entry" : "Create Entry"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
