import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { Booking } from "@/lib/models/booking"
import { User } from "@/lib/models/user"
import { AdminSettings } from "@/lib/models/admin-settings"

export const runtime = "nodejs"

type BookingDoc = {
  customerId: string
  providerId: string
  providerName: string
  serviceId: string
  serviceName: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  totalAmount: number
  createdAt: Date | string
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

function asDate(value: unknown) {
  return value instanceof Date ? value : new Date(String(value))
}

function getTrend(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? 100 : 0
  }

  return Number((((current - previous) / previous) * 100).toFixed(1))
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
    const firstDayCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startLastSixMonths = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const previousWindowStart = new Date(now)
    previousWindowStart.setDate(previousWindowStart.getDate() - 60)
    const currentWindowStart = new Date(now)
    currentWindowStart.setDate(currentWindowStart.getDate() - 30)

    const [bookings, totalCustomers, providerDocs, settingsDoc] = await Promise.all([
      Booking.find({ createdAt: { $gte: startLastSixMonths } })
        .select(
          "customerId providerId providerName serviceId serviceName status totalAmount createdAt"
        )
        .lean<BookingDoc[]>(),
      User.countDocuments({ role: "customer" }),
      User.find({ role: "provider" })
        .select("_id name serviceCategory providerRating providerReviews")
        .lean<
          Array<{
            _id: unknown
            name: string
            serviceCategory?: string
            providerRating?: number
            providerReviews?: number
          }>
        >(),
      AdminSettings.findOne({ key: "global" })
        .select("commissionRate")
        .lean<{ commissionRate?: number } | null>(),
    ])

    const commissionRate = settingsDoc?.commissionRate ?? 15

    const totalBookings = bookings.length
    const completedBookings = bookings.filter((booking) => booking.status === "completed")
    const grossRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0)
    const totalRevenue = Number(((grossRevenue * commissionRate) / 100).toFixed(2))

    const currentBookings = bookings.filter((booking) => asDate(booking.createdAt) >= currentWindowStart)
    const previousBookings = bookings.filter((booking) => {
      const createdAt = asDate(booking.createdAt)
      return createdAt >= previousWindowStart && createdAt < currentWindowStart
    })

    const currentGrossRevenue = currentBookings
      .filter((booking) => booking.status === "completed")
      .reduce((sum, booking) => sum + booking.totalAmount, 0)
    const previousGrossRevenue = previousBookings
      .filter((booking) => booking.status === "completed")
      .reduce((sum, booking) => sum + booking.totalAmount, 0)

    const currentRevenue = Number(((currentGrossRevenue * commissionRate) / 100).toFixed(2))
    const previousRevenue = Number(((previousGrossRevenue * commissionRate) / 100).toFixed(2))

    const activeCustomers = new Set(currentBookings.map((booking) => booking.customerId)).size

    const avgRating =
      providerDocs.length > 0
        ? Number(
            (
              providerDocs.reduce((sum, provider) => sum + (provider.providerRating ?? 0), 0) /
              providerDocs.length
            ).toFixed(1)
          )
        : 0

    const monthKeys: string[] = []
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      monthKeys.push(getMonthKey(d))
    }

    const monthMap = new Map(
      monthKeys.map((key) => [
        key,
        {
          month: new Date(`${key}-01T00:00:00`).toLocaleDateString("en-US", { month: "short" }),
          bookings: 0,
          revenue: 0,
        },
      ])
    )

    for (const booking of bookings) {
      const createdAt = asDate(booking.createdAt)
      const key = getMonthKey(createdAt)
      const monthData = monthMap.get(key)
      if (!monthData) {
        continue
      }

      monthData.bookings += 1
      if (booking.status === "completed") {
        monthData.revenue += booking.totalAmount
      }
    }

    const monthlyData = monthKeys
      .map((key) => monthMap.get(key))
      .filter((entry): entry is { month: string; bookings: number; revenue: number } => Boolean(entry))

    const serviceMap = new Map<string, { name: string; bookings: number; revenue: number }>()
    for (const booking of bookings) {
      const key = booking.serviceId || booking.serviceName
      if (!serviceMap.has(key)) {
        serviceMap.set(key, {
          name: booking.serviceName,
          bookings: 0,
          revenue: 0,
        })
      }

      const row = serviceMap.get(key)
      if (!row) continue
      row.bookings += 1
      if (booking.status === "completed") {
        row.revenue += booking.totalAmount
      }
    }

    const topServices = Array.from(serviceMap.values())
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5)
      .map((service) => ({
        name: service.name,
        bookings: service.bookings,
        revenue: service.revenue,
      }))

    const providerRevenueMap = new Map<
      string,
      { providerId: string; providerName: string; completedJobs: number; revenue: number }
    >()
    for (const booking of completedBookings) {
      const key = booking.providerId || booking.providerName
      if (!providerRevenueMap.has(key)) {
        providerRevenueMap.set(key, {
          providerId: booking.providerId,
          providerName: booking.providerName,
          completedJobs: 0,
          revenue: 0,
        })
      }

      const row = providerRevenueMap.get(key)
      if (!row) continue
      row.completedJobs += 1
      row.revenue += booking.totalAmount
    }

    const topProviders = Array.from(providerRevenueMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    const providerMetaMap = new Map(
      providerDocs.map((provider) => [
        String(provider._id),
        {
          name: provider.name,
          serviceCategory: provider.serviceCategory || "",
          rating: provider.providerRating ?? 0,
          reviews: provider.providerReviews ?? 0,
        },
      ])
    )

    const providerPerformance = topProviders.map((provider) => {
      const meta = providerMetaMap.get(provider.providerId)
      return {
        providerId: provider.providerId,
        providerName: provider.providerName,
        serviceCategory: meta?.serviceCategory || "",
        completedJobs: provider.completedJobs,
        rating: meta?.rating ?? 0,
        reviews: meta?.reviews ?? 0,
        revenue: provider.revenue,
      }
    })

    return NextResponse.json({
      summary: {
        totalRevenue,
        grossRevenue,
        commissionRate,
        revenueTrend: getTrend(currentRevenue, previousRevenue),
        totalBookings,
        bookingsTrend: getTrend(currentBookings.length, previousBookings.length),
        activeCustomers,
        customersTrend: getTrend(activeCustomers, totalCustomers > activeCustomers ? totalCustomers - activeCustomers : 0),
        avgRating,
      },
      monthlyData,
      topServices,
      topProviders,
      providerPerformance,
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
