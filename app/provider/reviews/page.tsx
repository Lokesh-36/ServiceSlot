"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Star, MessageSquare, Loader2 } from "lucide-react"

type ProviderReview = {
  id: string
  bookingId: string
  customerId: string
  customerName: string
  providerId: string
  providerName: string
  serviceId: string
  serviceName: string
  customerAvatar?: string
  rating: number
  comment: string
  date: string
}

type RatingBreakdown = {
  rating: number
  count: number
  percentage: number
}

type ReviewsPayload = {
  summary: {
    averageRating: number
    reviewsCount: number
    ratingBreakdown: RatingBreakdown[]
  }
  reviews: ProviderReview[]
}

export default function ReviewsPage() {
  const defaultAvatar =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face"
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reviews, setReviews] = useState<ProviderReview[]>([])
  const [summary, setSummary] = useState<ReviewsPayload["summary"]>({
    averageRating: 0,
    reviewsCount: 0,
    ratingBreakdown: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0, percentage: 0 })),
  })

  useEffect(() => {
    const loadReviews = async () => {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch("/api/reviews?scope=provider-me", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as ReviewsPayload & { message?: string }

        if (!response.ok) {
          setError(payload.message || "Unable to load reviews")
          return
        }

        setReviews(payload.reviews || [])
        setSummary(
          payload.summary || {
            averageRating: 0,
            reviewsCount: 0,
            ratingBreakdown: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0, percentage: 0 })),
          }
        )
      } catch {
        setError("Unable to load reviews")
      } finally {
        setIsLoading(false)
      }
    }

    void loadReviews()
  }, [])

  const ratingDistribution = useMemo(() => {
    if (summary.ratingBreakdown.length > 0) {
      return summary.ratingBreakdown
    }

    return [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0, percentage: 0 }))
  }, [summary.ratingBreakdown])

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading reviews...
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Reviews</h1>
        <p className="mt-1 text-muted-foreground">See what your customers are saying about your service</p>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center p-6 text-center">
            <div className="flex items-center gap-2">
              <Star className="h-8 w-8 fill-accent text-accent" />
              <span className="text-4xl font-bold text-foreground">{summary.averageRating.toFixed(1)}</span>
            </div>
            <div className="mt-2 flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < Math.round(summary.averageRating) ? "fill-accent text-accent" : "text-muted"}`}
                />
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Based on {summary.reviewsCount} reviews</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {ratingDistribution.map(({ rating, count, percentage }) => (
              <div key={rating} className="flex items-center gap-3">
                <span className="flex w-12 items-center gap-1 text-sm text-muted-foreground">
                  {rating} <Star className="h-3 w-3 fill-accent text-accent" />
                </span>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-8 text-sm text-muted-foreground">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Customer Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
          )}

          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet. Completed bookings reviewed by customers will appear here.</p>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
              <div key={review.id} className="border-b border-border pb-6 last:border-0 last:pb-0">
                <div className="flex items-start gap-4">
                  <Image
                    src={review.customerAvatar || defaultAvatar}
                    alt={review.customerName}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-foreground">{review.customerName}</h3>
                        <p className="text-sm text-muted-foreground">{review.serviceName}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{new Date(review.date).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-2 flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < review.rating ? "fill-accent text-accent" : "text-muted"}`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-muted-foreground">{review.comment}</p>
                  </div>
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
