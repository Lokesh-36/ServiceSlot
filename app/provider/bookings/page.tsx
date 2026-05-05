"use client"

import { useState } from "react"
import Image from "next/image"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/bookings-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, Clock, MapPin, Phone, CheckCircle, 
  XCircle, MessageSquare, Loader2
} from "lucide-react"

export default function ProviderBookingsPage() {
  const defaultAvatar =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=face"
  const { user } = useAuth()
  const { bookings, isLoading, updateBookingStatus } = useBookings()
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed" | "cancelled">("all")
  const [actionBookingId, setActionBookingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState("")
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const providerBookings = bookings.filter((b) => {
    if (!user) return false
    return b.providerId === user.id || b.providerName === user.name
  })
  
  const filteredBookings = providerBookings.filter(booking => {
    if (filter === "all") return true
    return booking.status === filter
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-accent/20 text-accent"
      case "pending":
        return "bg-chart-3/20 text-chart-3"
      case "completed":
        return "bg-primary/20 text-primary"
      case "cancelled":
        return "bg-destructive/20 text-destructive"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const filterTabs = [
    { value: "all", label: "All", count: providerBookings.length },
    { value: "pending", label: "Pending", count: providerBookings.filter(b => b.status === "pending").length },
    { value: "confirmed", label: "Confirmed", count: providerBookings.filter(b => b.status === "confirmed").length },
    { value: "completed", label: "Completed", count: providerBookings.filter(b => b.status === "completed").length },
    { value: "cancelled", label: "Cancelled", count: providerBookings.filter(b => b.status === "cancelled").length },
  ]

  const handleStatusUpdate = async (
    bookingId: string,
    status: "confirmed" | "completed" | "cancelled"
  ) => {
    setActionError("")
    setActionBookingId(bookingId)

    const result = await updateBookingStatus(bookingId, status)

    if (!result.success) {
      setActionError(result.error || "Unable to update booking status")
    }

    setActionBookingId(null)
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Bookings</h1>
        <p className="mt-1 text-muted-foreground">Manage all your service appointments</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value as typeof filter)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === tab.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {tab.label}
            <span className={`rounded-full px-2 py-0.5 text-xs ${
              filter === tab.value ? "bg-primary-foreground/20" : "bg-background"
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center text-muted-foreground">
            <div className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading bookings...
            </div>
          </CardContent>
        </Card>
      ) : filteredBookings.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground">No bookings found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === "all" 
                ? "You don't have any bookings yet" 
                : `No ${filter} bookings at the moment`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <Card key={booking.id} className="border-border/50">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    {actionError && actionBookingId === booking.id && (
                      <div className="mb-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                        {actionError}
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <Image
                        src={booking.customerAvatar || defaultAvatar}
                        alt={booking.customerName}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{booking.customerName}</h3>
                      </div>
                      <span className={`ml-auto rounded-full px-3 py-1 text-xs font-medium lg:ml-4 ${getStatusColor(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{booking.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{booking.timeSlot}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{booking.customerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{booking.address}</span>
                      </div>
                    </div>

                    {booking.notes && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-muted p-3">
                        <MessageSquare className="mt-0.5 h-4 w-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">{booking.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <p className="text-xl font-bold text-primary">Rs.{booking.totalAmount}/hr</p>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedBookingId((prev) => (prev === booking.id ? null : booking.id))
                      }
                    >
                      {selectedBookingId === booking.id ? "Hide Details" : "View Details"}
                    </Button>
                    
                    {booking.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10"
                          disabled={actionBookingId === booking.id}
                          onClick={() => void handleStatusUpdate(booking.id, "cancelled")}
                        >
                          {actionBookingId === booking.id ? (
                            <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="mr-1 h-4 w-4" />
                          )}
                          {actionBookingId === booking.id ? "Updating..." : "Decline"}
                        </Button>
                        <Button
                          size="sm"
                          disabled={actionBookingId === booking.id}
                          onClick={() => void handleStatusUpdate(booking.id, "confirmed")}
                        >
                          {actionBookingId === booking.id ? (
                            <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="mr-1 h-4 w-4" />
                          )}
                          {actionBookingId === booking.id ? "Updating..." : "Accept"}
                        </Button>
                      </div>
                    )}

                  </div>
                </div>

                {selectedBookingId === booking.id && (
                  <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
                    <h4 className="mb-3 text-sm font-semibold text-foreground">Booking Details</h4>
                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Booking ID:</span> {booking.id}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Customer Name:</span> {booking.customerName}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Customer Phone:</span> {booking.customerPhone}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Service:</span> {booking.serviceName}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Date:</span> {booking.date}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Time:</span> {booking.timeSlot}
                      </p>
                      <p className="text-muted-foreground sm:col-span-2">
                        <span className="font-medium text-foreground">Address:</span> {booking.address}
                      </p>
                      {booking.notes && (
                        <p className="text-muted-foreground sm:col-span-2">
                          <span className="font-medium text-foreground">Notes:</span> {booking.notes}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
