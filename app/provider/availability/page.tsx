"use client"

import { useEffect, useState } from "react"
import { timeSlots } from "@/lib/services-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, Save, CheckCircle, Loader2 } from "lucide-react"

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

type AvailabilityByDay = Record<string, string[]>

const defaultAvailability: AvailabilityByDay = {
  Monday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
  Tuesday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
  Wednesday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
  Thursday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
  Friday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
  Saturday: ["10:00 AM", "11:00 AM", "12:00 PM"],
  Sunday: [],
}

function normalizeAvailabilityByDay(input: unknown): AvailabilityByDay {
  const safeInput = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {}

  return Object.fromEntries(
    daysOfWeek.map((day) => {
      const slots = Array.isArray(safeInput[day])
        ? Array.from(
            new Set(
              (safeInput[day] as unknown[])
                .filter((slot): slot is string => typeof slot === "string")
                .map((slot) => slot.trim())
                .filter((slot) => slot.length > 0)
            )
          ).sort()
        : []
      return [day, slots]
    })
  ) as AvailabilityByDay
}

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<AvailabilityByDay>(defaultAvailability)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const loadAvailability = async () => {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch("/api/providers/me/availability", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as {
          message?: string
          availabilityByDay?: unknown
        }

        if (!response.ok) {
          setError(payload.message || "Unable to load availability")
          return
        }

        setAvailability(normalizeAvailabilityByDay(payload.availabilityByDay))
      } catch {
        setError("Unable to load availability")
      } finally {
        setIsLoading(false)
      }
    }

    void loadAvailability()
  }, [])

  const toggleSlot = (day: string, slot: string) => {
    setAvailability(prev => ({
      ...prev,
      [day]: prev[day].includes(slot)
        ? prev[day].filter(s => s !== slot)
        : [...prev[day], slot].sort()
    }))
  }

  const handleSave = async () => {
    setError("")
    setIsSaving(true)

    try {
      const response = await fetch("/api/providers/me/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availabilityByDay: availability }),
      })

      const payload = (await response.json()) as {
        message?: string
        availabilityByDay?: unknown
      }

      if (!response.ok) {
        setError(payload.message || "Unable to save availability")
        return
      }

      setAvailability(normalizeAvailabilityByDay(payload.availabilityByDay))
      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 3000)
    } catch {
      setError("Unable to save availability")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading availability...
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Availability</h1>
          <p className="mt-1 text-muted-foreground">Set your working hours and available time slots</p>
        </div>
        <Button onClick={() => void handleSave()} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {isSaved && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-accent/10 p-3 text-sm text-accent">
          <CheckCircle className="h-4 w-4" />
          Availability saved successfully!
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {daysOfWeek.map((day) => (
          <Card key={day} className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  {day}
                </span>
                <span className="text-sm font-normal text-muted-foreground">
                  {availability[day].length} slots
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map((slot) => {
                  const isSelected = availability[day].includes(slot)
                  return (
                    <button
                      key={slot}
                      onClick={() => toggleSlot(day, slot)}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
              {availability[day].length === 0 && (
                <p className="text-sm text-muted-foreground italic">Not available</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
