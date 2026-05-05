"use client"

import { useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type LocationSearchSelectProps = {
  id?: string
  value: string
  options: string[]
  onChange: (value: string) => void
  updateValueOnType?: boolean
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  allowEmptyOption?: boolean
  emptyOptionLabel?: string
}

export function LocationSearchSelect({
  id,
  value,
  options,
  onChange,
  updateValueOnType = true,
  placeholder = "Select location",
  required,
  disabled,
  className,
  allowEmptyOption,
  emptyOptionLabel = "All Locations",
}: LocationSearchSelectProps) {
  const [query, setQuery] = useState(value)
  const [isOpen, setIsOpen] = useState(false)
  const [hasTypedAfterOpen, setHasTypedAfterOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setQuery(value)
    if (!isOpen) {
      setHasTypedAfterOpen(false)
    }
  }, [value, isOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current) {
        return
      }

      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const normalizedQuery = query.toLowerCase().trim()
  const filteredOptions = hasTypedAfterOpen
    ? options.filter((option) => option.toLowerCase().includes(normalizedQuery))
    : options

  const handleSelect = (nextValue: string) => {
    setQuery(nextValue)
    onChange(nextValue)
    setHasTypedAfterOpen(false)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Input
        id={id}
        value={query}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        onFocus={() => {
          setIsOpen(true)
          setHasTypedAfterOpen(false)
        }}
        onClick={() => {
          setIsOpen(true)
          setHasTypedAfterOpen(false)
        }}
        onChange={(event) => {
          const nextValue = event.target.value
          setQuery(nextValue)
          if (updateValueOnType) {
            onChange(nextValue)
          }
          setHasTypedAfterOpen(true)
          setIsOpen(true)
        }}
      />

      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-input bg-background shadow-md">
          {allowEmptyOption && (
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => handleSelect("")}
            >
              {emptyOptionLabel}
            </button>
          )}

          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option}
                type="button"
                className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(option)}
              >
                {option}
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-muted-foreground">No location found</p>
          )}
        </div>
      )}
    </div>
  )
}
