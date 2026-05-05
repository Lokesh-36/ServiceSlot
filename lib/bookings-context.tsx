"use client"

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react"
import { Booking } from "./services-data"
import { useAuth } from "@/lib/auth-context"

interface BookingsContextType {
  bookings: Booking[]
  isLoading: boolean
  addBooking: (booking: Omit<Booking, "id" | "createdAt">) => Promise<{ success: boolean; error?: string }>
  updateBookingStatus: (
    bookingId: string,
    status: Booking["status"]
  ) => Promise<{ success: boolean; error?: string }>
  refreshBookings: () => Promise<void>
  getBookingsByCustomer: (customerId: string) => Booking[]
  getBookingsByProvider: (providerId: string) => Booking[]
}

const BookingsContext = createContext<BookingsContextType | undefined>(undefined)

function parseApiError(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = payload.message
    if (typeof message === "string" && message.trim().length > 0) {
      return message
    }
  }

  return fallback
}

function toBookingArray(payload: unknown): Booking[] {
  if (!payload || typeof payload !== "object" || !("bookings" in payload)) {
    return []
  }

  const candidate = payload.bookings
  if (!Array.isArray(candidate)) {
    return []
  }

  return candidate as Booking[]
}

function toSingleBooking(payload: unknown): Booking | null {
  if (!payload || typeof payload !== "object" || !("booking" in payload)) {
    return null
  }

  return payload.booking as Booking
}

export function BookingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refreshBookings = async () => {
    if (!user) {
      setBookings([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/bookings", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        setBookings([])
        return
      }

      const payload = await response.json()
      setBookings(toBookingArray(payload))
    } catch {
      setBookings([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void refreshBookings()
  }, [user?.id])

  const addBooking = async (bookingData: Omit<Booking, "id" | "createdAt">) => {
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      })

      const payload = await response.json()
      if (!response.ok) {
        return {
          success: false,
          error: parseApiError(payload, "Failed to create booking"),
        }
      }

      const booking = toSingleBooking(payload)
      if (!booking) {
        return { success: false, error: "Invalid booking response" }
      }

      setBookings((prev) => [booking, ...prev])
      return { success: true }
    } catch {
      return { success: false, error: "Unable to create booking. Please try again." }
    }
  }

  const updateBookingStatus = async (bookingId: string, status: Booking["status"]) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      const payload = await response.json()
      if (!response.ok) {
        return {
          success: false,
          error: parseApiError(payload, "Failed to update booking status"),
        }
      }

      const updatedBooking = toSingleBooking(payload)
      if (!updatedBooking) {
        return { success: false, error: "Invalid booking response" }
      }

      setBookings((prev) =>
        prev.map((booking) => (booking.id === updatedBooking.id ? updatedBooking : booking))
      )

      return { success: true }
    } catch {
      return { success: false, error: "Unable to update booking status. Please try again." }
    }
  }

  const getBookingsByCustomer = (customerId: string) =>
    bookings.filter((booking) => booking.customerId === customerId)

  const getBookingsByProvider = (providerId: string) =>
    bookings.filter((booking) => booking.providerId === providerId)

  const value = useMemo(
    () => ({
      bookings,
      isLoading,
      addBooking,
      updateBookingStatus,
      refreshBookings,
      getBookingsByCustomer,
      getBookingsByProvider,
    }),
    [bookings, isLoading]
  )

  return (
    <BookingsContext.Provider value={value}>
      {children}
    </BookingsContext.Provider>
  )
}

export function useBookings() {
  const context = useContext(BookingsContext)
  if (context === undefined) {
    throw new Error("useBookings must be used within a BookingsProvider")
  }
  return context
}
