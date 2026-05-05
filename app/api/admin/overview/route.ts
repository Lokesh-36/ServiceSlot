import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { User } from "@/lib/models/user"
import { Booking } from "@/lib/models/booking"
import { AdminSettings } from "@/lib/models/admin-settings"

export const runtime = "nodejs"

function getTrend(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? 100 : 0
  }

  return Number((((current - previous) / previous) * 100).toFixed(1))
}

function asDate(value: unknown) {
  return value instanceof Date ? value : new Date(String(value))
}

export async function GET() {
  try {
    const currentUser = await getAuthenticatedUser()

    if (!currentUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (currentUser.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const now = new Date()
    const currentWindowStart = new Date(now)
    currentWindowStart.setDate(currentWindowStart.getDate() - 30)

    const previousWindowStart = new Date(now)
    previousWindowStart.setDate(previousWindowStart.getDate() - 60)

    const [
      totalCustomers,
      currentCustomers,
      previousCustomers,
      totalProviders,
      currentProviders,
      previousProviders,
      bookings,
      settingsDoc,
      recentBookingsRaw,
      providerRatings,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "customer", createdAt: { $gte: currentWindowStart } }),
      User.countDocuments({
        role: "customer",
        createdAt: { $gte: previousWindowStart, $lt: currentWindowStart },
      }),
      User.countDocuments({ role: "provider" }),
      User.countDocuments({ role: "provider", createdAt: { $gte: currentWindowStart } }),
      User.countDocuments({
        role: "provider",
        createdAt: { $gte: previousWindowStart, $lt: currentWindowStart },
      }),
      Booking.find({})
        .select("status totalAmount createdAt")
        .lean<Array<{ status: string; totalAmount: number; createdAt: Date | string }>>(),
      AdminSettings.findOne({ key: "global" })
        .select("commissionRate")
        .lean<{ commissionRate?: number } | null>(),
      Booking.find({})
        .select(
          "_id customerId customerName providerId providerName serviceName status totalAmount createdAt"
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .lean<
          Array<{
            _id: unknown
            customerId: string
            customerName: string
            providerId: string
            providerName: string
            serviceName: string
            status: "pending" | "confirmed" | "completed" | "cancelled"
            totalAmount: number
            createdAt: Date | string
          }>
        >(),
      User.find({ role: "provider" })
        .select("_id name serviceCategory providerRating providerReviews avatar")
        .sort({ providerRating: -1, providerReviews: -1 })
        .limit(5)
        .lean<
          Array<{
            _id: unknown
            name: string
            serviceCategory?: string
            providerRating?: number
            providerReviews?: number
            avatar?: string
          }>
        >(),
    ])

    const commissionRate = settingsDoc?.commissionRate ?? 15

    const recentUserIds = Array.from(
      new Set(
        recentBookingsRaw
          .flatMap((booking) => [booking.customerId, booking.providerId])
          .filter(Boolean)
      )
    )

    const recentUsers =
      recentUserIds.length > 0
        ? await User.find({ _id: { $in: recentUserIds } })
            .select("_id avatar")
            .lean<Array<{ _id: unknown; avatar?: string }>>()
        : []

    const recentAvatarMap = new Map(recentUsers.map((user) => [String(user._id), user.avatar || ""]))

    const totalBookings = bookings.length
    const currentBookings = bookings.filter((booking) => asDate(booking.createdAt) >= currentWindowStart).length
    const previousBookings = bookings.filter((booking) => {
      const createdAt = asDate(booking.createdAt)
      return createdAt >= previousWindowStart && createdAt < currentWindowStart
    }).length

    const completedBookings = bookings.filter((booking) => booking.status === "completed")
    const pendingBookings = bookings.filter((booking) => booking.status === "pending").length
    const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed").length
    const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled").length

    const grossRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0)
    const currentGrossRevenue = completedBookings
      .filter((booking) => asDate(booking.createdAt) >= currentWindowStart)
      .reduce((sum, booking) => sum + booking.totalAmount, 0)
    const previousGrossRevenue = completedBookings
      .filter((booking) => {
        const createdAt = asDate(booking.createdAt)
        return createdAt >= previousWindowStart && createdAt < currentWindowStart
      })
      .reduce((sum, booking) => sum + booking.totalAmount, 0)

    const totalRevenue = Number(((grossRevenue * commissionRate) / 100).toFixed(2))
    const currentRevenue = Number(((currentGrossRevenue * commissionRate) / 100).toFixed(2))
    const previousRevenue = Number(((previousGrossRevenue * commissionRate) / 100).toFixed(2))

    const avgRating =
      providerRatings.length > 0
        ? Number(
            (
              providerRatings.reduce((sum, provider) => sum + (provider.providerRating ?? 0), 0) /
              providerRatings.length
            ).toFixed(1)
          )
        : 0

    const satisfactionRate =
      totalBookings > 0 ? Math.round((completedBookings.length / totalBookings) * 100) : 0

    return NextResponse.json({
      stats: {
        customers: {
          total: totalCustomers,
          trend: getTrend(currentCustomers, previousCustomers),
        },
        providers: {
          total: totalProviders,
          trend: getTrend(currentProviders, previousProviders),
        },
        bookings: {
          total: totalBookings,
          trend: getTrend(currentBookings, previousBookings),
        },
        revenue: {
          total: totalRevenue,
          grossTotal: grossRevenue,
          commissionRate,
          trend: getTrend(currentRevenue, previousRevenue),
        },
      },
      statusCounts: {
        pending: pendingBookings,
        confirmed: confirmedBookings,
        completed: completedBookings.length,
        cancelled: cancelledBookings,
      },
      platformOverview: {
        avgRating,
        satisfactionRate,
      },
      recentBookings: recentBookingsRaw.map((booking) => ({
        id: String(booking._id),
        customerName: booking.customerName,
        customerAvatar: recentAvatarMap.get(booking.customerId) || "",
        providerName: booking.providerName,
        providerAvatar: recentAvatarMap.get(booking.providerId) || "",
        serviceName: booking.serviceName,
        status: booking.status,
        totalAmount: booking.totalAmount,
        createdAt:
          typeof booking.createdAt === "string"
            ? booking.createdAt
            : booking.createdAt.toISOString(),
      })),
      topProviders: providerRatings.map((provider) => ({
        id: String(provider._id),
        name: provider.name,
        avatar: provider.avatar || "",
        serviceCategory: provider.serviceCategory || "",
        rating: provider.providerRating ?? 0,
        reviews: provider.providerReviews ?? 0,
      })),
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
