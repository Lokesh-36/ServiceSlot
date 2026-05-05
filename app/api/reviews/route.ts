import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { Review } from "@/lib/models/review"
import { Booking } from "@/lib/models/booking"
import { User } from "@/lib/models/user"
import { createReviewSchema } from "@/lib/validators/review"

export const runtime = "nodejs"

type ReviewDoc = {
  _id: unknown
  bookingId: string
  customerId: string
  customerName: string
  providerId: string
  providerName: string
  serviceId: string
  serviceName: string
  customerAvatar?: string
  providerAvatar?: string
  rating: number
  comment?: string
  createdAt: Date | string
}

function toClientReview(review: ReviewDoc) {
  return {
    id: String(review._id),
    bookingId: review.bookingId,
    customerId: review.customerId,
    customerName: review.customerName,
    providerId: review.providerId,
    providerName: review.providerName,
    serviceId: review.serviceId,
    serviceName: review.serviceName,
    rating: review.rating,
    comment: review.comment || "",
    customerAvatar: review.customerAvatar || "",
    providerAvatar: review.providerAvatar || "",
    date: typeof review.createdAt === "string" ? review.createdAt : review.createdAt.toISOString(),
  }
}

async function attachReviewAvatars(reviews: ReviewDoc[]) {
  const userIds = Array.from(
    new Set(
      reviews
        .flatMap((review) => [review.customerId, review.providerId])
        .filter(Boolean)
    )
  )

  if (userIds.length === 0) {
    return reviews
  }

  const users = await User.find({ _id: { $in: userIds } })
    .select("_id avatar")
    .lean<Array<{ _id: unknown; avatar?: string }>>()

  const avatarMap = new Map(users.map((user) => [String(user._id), user.avatar || ""]))

  return reviews.map((review) => ({
    ...review,
    customerAvatar: avatarMap.get(review.customerId) || "",
    providerAvatar: avatarMap.get(review.providerId) || "",
  }))
}

function buildRatingBreakdown(reviews: Array<{ rating: number }>) {
  const total = reviews.length

  return [5, 4, 3, 2, 1].map((rating) => {
    const count = reviews.filter((review) => review.rating === rating).length
    return {
      rating,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }
  })
}

async function updateProviderReviewMetrics(providerId: string) {
  const aggregation = await Review.aggregate<{ _id: string; averageRating: number; reviewsCount: number }>([
    { $match: { providerId } },
    {
      $group: {
        _id: "$providerId",
        averageRating: { $avg: "$rating" },
        reviewsCount: { $sum: 1 },
      },
    },
  ])

  const metrics = aggregation[0] || {
    _id: providerId,
    averageRating: 0,
    reviewsCount: 0,
  }

  const averageRating = Number(metrics.averageRating.toFixed(1))

  await User.findOneAndUpdate(
    { _id: providerId, role: "provider" },
    {
      providerRating: averageRating,
      providerReviews: metrics.reviewsCount,
    }
  )

  return {
    averageRating,
    reviewsCount: metrics.reviewsCount,
  }
}

export async function GET(request: Request) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const scope = searchParams.get("scope")
    const providerId = searchParams.get("providerId")?.trim()

    await connectToDatabase()

    if (scope === "provider-me") {
      if (authUser.role !== "provider") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 })
      }

      const reviews = await Review.find({ providerId: authUser.id })
        .sort({ createdAt: -1 })
        .lean<ReviewDoc[]>()

      const summary = {
        averageRating:
          reviews.length > 0
            ? Number((reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1))
            : 0,
        reviewsCount: reviews.length,
        ratingBreakdown: buildRatingBreakdown(reviews),
      }

      const reviewsWithAvatars = await attachReviewAvatars(reviews)

      return NextResponse.json({
        summary,
        reviews: reviewsWithAvatars.map(toClientReview),
      })
    }

    if (scope === "customer-me") {
      if (authUser.role !== "customer") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 })
      }

      const reviews = await Review.find({ customerId: authUser.id })
        .sort({ createdAt: -1 })
        .lean<ReviewDoc[]>()

      const reviewsWithAvatars = await attachReviewAvatars(reviews)

      return NextResponse.json({ reviews: reviewsWithAvatars.map(toClientReview) })
    }

    if (scope === "provider") {
      if (!providerId) {
        return NextResponse.json({ message: "providerId is required" }, { status: 400 })
      }

      const reviews = await Review.find({ providerId })
        .sort({ createdAt: -1 })
        .lean<ReviewDoc[]>()

      const summary = {
        averageRating:
          reviews.length > 0
            ? Number((reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1))
            : 0,
        reviewsCount: reviews.length,
        ratingBreakdown: buildRatingBreakdown(reviews),
      }

      const reviewsWithAvatars = await attachReviewAvatars(reviews)

      return NextResponse.json({
        summary,
        reviews: reviewsWithAvatars.map(toClientReview),
      })
    }

    return NextResponse.json({ message: "Invalid scope" }, { status: 400 })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "customer") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createReviewSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid review payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const booking = await Booking.findById(parsed.data.bookingId)
      .select(
        "_id customerId customerName providerId providerName serviceId serviceName status"
      )
      .lean<
        | {
            _id: unknown
            customerId: string
            customerName: string
            providerId: string
            providerName: string
            serviceId: string
            serviceName: string
            status: "pending" | "confirmed" | "completed" | "cancelled"
          }
        | null
      >()

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 })
    }

    if (booking.customerId !== authUser.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    if (booking.status !== "completed") {
      return NextResponse.json(
        { message: "Only completed bookings can be reviewed" },
        { status: 400 }
      )
    }

    const existingReview = await Review.findOne({ bookingId: String(booking._id) })
      .select("_id")
      .lean<{ _id: unknown } | null>()

    if (existingReview) {
      return NextResponse.json(
        { message: "Review already submitted for this booking" },
        { status: 409 }
      )
    }

    const review = await Review.create({
      bookingId: String(booking._id),
      customerId: booking.customerId,
      customerName: booking.customerName,
      providerId: booking.providerId,
      providerName: booking.providerName,
      serviceId: booking.serviceId,
      serviceName: booking.serviceName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    })

    const providerMetrics = await updateProviderReviewMetrics(booking.providerId)

    return NextResponse.json(
      {
        review: toClientReview(review.toObject() as ReviewDoc),
        providerMetrics,
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
