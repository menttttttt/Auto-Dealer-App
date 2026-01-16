"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value?: number
  onChange?: (value: number) => void
  onValueChange?: (value: number) => void
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, value, onChange, onValueChange, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState("")

    // Format number with dots as thousand separators
    const formatNumber = (num: number): string => {
      if (isNaN(num) || num === 0) return ""
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    }

    // Parse formatted string back to number
    const parseNumber = (str: string): number => {
      const cleaned = str.replace(/\./g, "")
      const num = Number.parseInt(cleaned, 10)
      return isNaN(num) ? 0 : num
    }

    // Update display value when prop value changes
    React.useEffect(() => {
      if (value !== undefined) {
        setDisplayValue(formatNumber(value))
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value

      // Only allow numbers and dots
      if (!/^[\d.]*$/.test(inputValue)) return

      // Remove multiple consecutive dots
      const cleanedValue = inputValue.replace(/\.+/g, ".")

      // Parse to number
      const numericValue = parseNumber(cleanedValue)

      // Format and set display value
      const formatted = formatNumber(numericValue)
      setDisplayValue(formatted)

      // Call onChange callbacks
      onChange?.(numericValue)
      onValueChange?.(numericValue)
    }

    return (
      <Input
        {...props}
        ref={ref}
        type="text"
        value={displayValue}
        onChange={handleChange}
        className={cn(className)}
        placeholder="0"
      />
    )
  },
)
NumberInput.displayName = "NumberInput"

export { NumberInput }
