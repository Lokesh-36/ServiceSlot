"use client"

import { useEffect, useMemo, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/bookings-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, Clock, MapPin, User, CheckCircle, 
  XCircle, AlertCircle, Loader2, Star, MessageSquare
} from "lucide-react"

type CustomerReview = {
  id: string
  bookingId: string
  rating: number
  comment: string
}

export default function BookingsPage() {
  const { user } = useAuth()
  const { getBookingsByCustomer, updateBookingStatus } = useBookings()
  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "completed" | "cancelled">("all")
  const [reviewsByBookingId, setReviewsByBookingId] = useState<Record<string, CustomerReview>>({})
  const [reviewingBookingId, setReviewingBookingId] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [reviewError, setReviewError] = useState("")
  const [reviewSuccess, setReviewSuccess] = useState("")
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const userBookings = user ? getBookingsByCustomer(user.id) : []

  useEffect(() => {
    const loadMyReviews = async () => {
      if (!user) {
        setReviewsByBookingId({})
        return
      }

      try {
        const response = await fetch("/api/reviews?scope=customer-me", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { reviews?: CustomerReview[] }
        if (!response.ok || !payload.reviews) {
          return
        }

        const nextMap = payload.reviews.reduce<Record<string, CustomerReview>>((acc, review) => {
          acc[review.bookingId] = review
          return acc
        }, {})

        setReviewsByBookingId(nextMap)
      } catch {
        // Keep page usable even if review list fails.
      }
    }

    void loadMyReviews()
  }, [user?.id])
  
  const filteredBookings = userBookings.filter(booking => {
    if (filter === "all") return true
    return booking.status === filter
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const reviewableBookingsCount = useMemo(
    () =>
      userBookings.filter(
        (booking) => booking.status === "completed" && !reviewsByBookingId[booking.id]
      ).length,
    [reviewsByBookingId, userBookings]
  )

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="h-4 w-4 text-accent" />
      case "pending":
        return <Loader2 className="h-4 w-4 text-chart-3" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-primary" />
      case "cancelled":
        return <XCircle className="h-4 w-4 text-destructive" />
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />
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
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "confirmed", label: "Confirmed" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ]

  const submitReview = async (bookingId: string) => {
    setReviewError("")
    setReviewSuccess("")
    setIsSubmittingReview(true)

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          rating,
          comment,
        }),
      })

      const payload = (await response.json()) as {
        message?: string
        review?: CustomerReview
      }

      if (!response.ok || !payload.review) {
        setReviewError(payload.message || "Unable to submit review")
        return
      }

      setReviewsByBookingId((prev) => ({
        ...prev,
        [payload.review!.bookingId]: payload.review!,
      }))
      setReviewSuccess("Review submitted successfully")
      setReviewingBookingId(null)
      setRating(5)
      setComment("")
    } catch {
      setReviewError("Unable to submit review")
    } finally {
      setIsSubmittingReview(false)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">My Bookings</h1>
        <p className="mt-1 text-muted-foreground">View and manage your service appointments</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value as typeof filter)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === tab.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {reviewableBookingsCount > 0 && (
        <div className="mb-4 rounded-lg bg-accent/10 p-3 text-sm text-accent">
          You have {reviewableBookingsCount} completed booking{reviewableBookingsCount > 1 ? "s" : ""} pending review.
        </div>
      )}

      {reviewSuccess && (
        <div className="mb-4 rounded-lg bg-accent/10 p-3 text-sm text-accent">{reviewSuccess}</div>
      )}

      {reviewError && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{reviewError}</div>
      )}

      {filteredBookings.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground">No bookings found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === "all" 
                ? "You haven't made any bookings yet" 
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
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-foreground">{booking.serviceName}</h3>
                      <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="h-4 w-4" />
                        <span>Provider: <span className="text-foreground font-medium">{booking.providerName}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{booking.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{booking.timeSlot}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{booking.address}</span>
                      </div>
                    </div>

                    {booking.notes && (
                      <p className="mt-3 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Notes:</span> {booking.notes}
                      </p>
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
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => updateBookingStatus(booking.id, "cancelled")}
                      >
                        Cancel Booking
                      </Button>
                    )}

                    {booking.status === "confirmed" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => updateBookingStatus(booking.id, "completed")}
                        >
                          Mark Completed
                        </Button>
                      </div>
                    )}

                    {booking.status === "completed" && (
                      <div className="w-full max-w-sm space-y-2">
                        {reviewsByBookingId[booking.id] ? (
                          <div className="rounded-lg bg-accent/10 p-3 text-sm text-accent">
                            <div className="mb-1 flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < reviewsByBookingId[booking.id].rating
                                      ? "fill-accent text-accent"
                                      : "text-muted"
                                  }`}
                                />
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {reviewsByBookingId[booking.id].comment?.trim() || "No written review"}
                            </p>
                          </div>
                        ) : reviewingBookingId === booking.id ? (
                          <div className="rounded-lg border border-border p-3">
                            <p className="mb-2 text-sm font-medium text-foreground">Rate this service</p>
                            <div className="mb-3 flex gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => setRating(i + 1)}
                                  className="rounded p-0.5"
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      i < rating ? "fill-accent text-accent" : "text-muted"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <textarea
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="Share your experience (optional)"
                              className="mb-3 flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={isSubmittingReview}
                                onClick={() => void submitReview(booking.id)}
                              >
                                {isSubmittingReview ? (
                                  <>
                                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                                    Submitting...
                                  </>
                                ) : (
                                  <>
                                    <MessageSquare className="mr-1 h-4 w-4" />
                                    Submit Review
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isSubmittingReview}
                                onClick={() => {
                                  setReviewingBookingId(null)
                                  setRating(5)
                                  setComment("")
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReviewingBookingId(booking.id)
                              setRating(5)
                              setComment("")
                              setReviewError("")
                              setReviewSuccess("")
                            }}
                          >
                            <Star className="mr-1 h-4 w-4" />
                            Write Review
                          </Button>
                        )}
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
                        <span className="font-medium text-foreground">Provider Name:</span> {booking.providerName}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Provider ID:</span> {booking.providerId}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Provider Phone:</span> {booking.providerPhone || "-"}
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
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Customer Phone:</span> {booking.customerPhone}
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
