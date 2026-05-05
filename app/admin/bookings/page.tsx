"use client"

import { useState } from "react"
import { useBookings } from "@/lib/bookings-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, Calendar, Clock, MapPin, User, IndianRupee,
  CheckCircle, XCircle, AlertCircle, Loader2
} from "lucide-react"

export default function AdminBookingsPage() {
  const { bookings, updateBookingStatus } = useBookings()
  const [searchQuery, setSearchQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed" | "cancelled">("all")
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const filteredBookings = bookings
    .filter(booking => {
      if (filter !== "all" && booking.status !== filter) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          booking.customerName.toLowerCase().includes(query) ||
          booking.providerName.toLowerCase().includes(query) ||
          booking.serviceName.toLowerCase().includes(query)
        )
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />
      case "pending":
        return <Loader2 className="h-4 w-4" />
      case "completed":
        return <CheckCircle className="h-4 w-4" />
      case "cancelled":
        return <XCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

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
    { value: "all", label: "All", count: bookings.length },
    { value: "pending", label: "Pending", count: bookings.filter(b => b.status === "pending").length },
    { value: "confirmed", label: "Confirmed", count: bookings.filter(b => b.status === "confirmed").length },
    { value: "completed", label: "Completed", count: bookings.filter(b => b.status === "completed").length },
    { value: "cancelled", label: "Cancelled", count: bookings.filter(b => b.status === "cancelled").length },
  ]

  const selectedBooking = filteredBookings.find((booking) => booking.id === selectedBookingId) || null

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">All Bookings</h1>
          <p className="mt-1 text-muted-foreground">Monitor and manage platform bookings</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold text-foreground">{bookings.length}</span>
          <span className="text-sm text-muted-foreground">Total</span>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search bookings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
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
      </div>

      <Card className="border-border/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Booking</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Provider</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Schedule</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-foreground">{booking.serviceName}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">{booking.customerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-foreground">{booking.providerName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-sm">
                        <p className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {booking.date}
                        </p>
                        <p className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {booking.timeSlot}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <IndianRupee className="h-4 w-4" />
                        {booking.totalAmount}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setSelectedBookingId((prev) => (prev === booking.id ? null : booking.id))
                          }
                        >
                          {selectedBookingId === booking.id ? "Hide" : "View"}
                        </Button>
                        {booking.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => updateBookingStatus(booking.id, "cancelled")}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateBookingStatus(booking.id, "confirmed")}
                            >
                              Approve
                            </Button>
                          </>
                        )}
                        {booking.status === "confirmed" && (
                          <Button
                            size="sm"
                            onClick={() => updateBookingStatus(booking.id, "completed")}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selectedBooking && (
        <Card className="mt-6 border-border/50">
          <CardContent className="p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Booking Details</h3>
            <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Booking ID:</span> {selectedBooking.id}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Customer:</span> {selectedBooking.customerName}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Customer Phone:</span> {selectedBooking.customerPhone}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Provider:</span> {selectedBooking.providerName}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Provider Account ID:</span> {selectedBooking.providerId}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Provider Phone:</span> {selectedBooking.providerPhone || "-"}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Service:</span> {selectedBooking.serviceName}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Date:</span> {selectedBooking.date}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Time:</span> {selectedBooking.timeSlot}
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Amount:</span> Rs.{selectedBooking.totalAmount}
              </p>
              <p className="text-muted-foreground lg:col-span-3">
                <span className="font-medium text-foreground">Address:</span> {selectedBooking.address}
              </p>
              {selectedBooking.notes && (
                <p className="text-muted-foreground lg:col-span-3">
                  <span className="font-medium text-foreground">Notes:</span> {selectedBooking.notes}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
