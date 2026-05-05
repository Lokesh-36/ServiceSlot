import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Booking } from "@/lib/models/booking"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { createBookingSchema } from "@/lib/validators/booking"

export const runtime = "nodejs"

function toClientBooking(booking: {
  _id: unknown
  customerId: string
  customerName: string
  customerPhone: string
  customerAvatar?: string
  providerId: string
  providerName: string
  providerPhone?: string
  providerAvatar?: string
  serviceId: string
  serviceName: string
  date: string
  timeSlot: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  address: string
  notes?: string
  totalAmount: number
  createdAt: Date | string
}) {
  return {
    id: String(booking._id),
    customerId: booking.customerId,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    customerAvatar: booking.customerAvatar || "",
    providerId: booking.providerId,
    providerName: booking.providerName,
    providerPhone: booking.providerPhone || "",
    providerAvatar: booking.providerAvatar || "",
    serviceId: booking.serviceId,
    serviceName: booking.serviceName,
    date: booking.date,
    timeSlot: booking.timeSlot,
    status: booking.status,
    address: booking.address,
    notes: booking.notes,
    totalAmount: booking.totalAmount,
    createdAt:
      typeof booking.createdAt === "string"
        ? booking.createdAt
        : booking.createdAt.toISOString(),
  }
}

export async function GET() {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    await connectToDatabase()

    let query: Record<string, unknown> = {}
    if (authUser.role === "customer") {
      query = { customerId: authUser.id }
    } else if (authUser.role === "provider") {
      query = {
        $or: [{ providerId: authUser.id }, { providerName: authUser.name }],
      }
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean<
      Array<{
        _id: unknown
        customerId: string
        customerName: string
        customerPhone: string
        customerAvatar?: string
        providerId: string
        providerName: string
        providerPhone?: string
        providerAvatar?: string
        serviceId: string
        serviceName: string
        date: string
        timeSlot: string
        status: "pending" | "confirmed" | "completed" | "cancelled"
        address: string
        notes?: string
        totalAmount: number
        createdAt: Date | string
      }>
    >()

    const missingProviderPhoneIds = Array.from(
      new Set(
        bookings
          .filter((booking) => !booking.providerPhone)
          .map((booking) => booking.providerId)
          .filter(Boolean)
      )
    )

    const bookingCustomerIds = Array.from(
      new Set(
        bookings
          .map((booking) => booking.customerId)
          .filter(Boolean)
      )
    )

    const bookingProviderIds = Array.from(
      new Set(
        bookings
          .map((booking) => booking.providerId)
          .filter(Boolean)
      )
    )

    let providerPhoneMap = new Map<string, string>()
    let customerAvatarMap = new Map<string, string>()
    let providerAvatarMap = new Map<string, string>()
    if (missingProviderPhoneIds.length > 0) {
      const providers = await User.find({ _id: { $in: missingProviderPhoneIds }, role: "provider" })
        .select("_id phone")
        .lean<Array<{ _id: unknown; phone?: string }>>()

      providerPhoneMap = new Map(
        providers
          .filter((provider) => typeof provider.phone === "string" && provider.phone.length > 0)
          .map((provider) => [String(provider._id), provider.phone as string])
      )

      if (providerPhoneMap.size > 0) {
        const bulkOperations = bookings
          .filter((booking) => !booking.providerPhone)
          .map((booking) => {
            const phone = providerPhoneMap.get(booking.providerId)
            if (!phone) {
              return null
            }

            return {
              updateOne: {
                filter: { _id: booking._id },
                update: { providerPhone: phone },
              },
            }
          })
          .filter(Boolean)

        if (bulkOperations.length > 0) {
          await Booking.bulkWrite(bulkOperations as never[])
        }
      }
    }

    const avatarUserIds = Array.from(new Set([...bookingCustomerIds, ...bookingProviderIds]))
    if (avatarUserIds.length > 0) {
      const users = await User.find({ _id: { $in: avatarUserIds } })
        .select("_id avatar role")
        .lean<Array<{ _id: unknown; avatar?: string; role?: string }>>()

      customerAvatarMap = new Map(
        users
          .filter((user) => user.role === "customer" && typeof user.avatar === "string" && user.avatar.length > 0)
          .map((user) => [String(user._id), user.avatar as string])
      )

      providerAvatarMap = new Map(
        users
          .filter((user) => user.role === "provider" && typeof user.avatar === "string" && user.avatar.length > 0)
          .map((user) => [String(user._id), user.avatar as string])
      )

      const avatarUpdates = bookings
        .map((booking) => {
          const customerAvatar = customerAvatarMap.get(booking.customerId) || ""
          const providerAvatar = providerAvatarMap.get(booking.providerId) || ""

          if (!customerAvatar && !providerAvatar) {
            return null
          }

          const setPayload: Record<string, string> = {}
          if (booking.customerAvatar !== customerAvatar) {
            setPayload.customerAvatar = customerAvatar
          }
          if (booking.providerAvatar !== providerAvatar) {
            setPayload.providerAvatar = providerAvatar
          }

          if (Object.keys(setPayload).length === 0) {
            return null
          }

          return {
            updateOne: {
              filter: { _id: booking._id },
              update: { $set: setPayload },
            },
          }
        })
        .filter(Boolean)

      if (avatarUpdates.length > 0) {
        await Booking.bulkWrite(avatarUpdates as never[])
      }
    }

    const hydratedBookings = bookings.map((booking) => ({
      ...booking,
      providerPhone: booking.providerPhone || providerPhoneMap.get(booking.providerId) || "",
      customerAvatar: customerAvatarMap.get(booking.customerId) || booking.customerAvatar || "",
      providerAvatar: providerAvatarMap.get(booking.providerId) || booking.providerAvatar || "",
    }))

    return NextResponse.json({
      bookings: hydratedBookings.map((booking) => toClientBooking(booking as never)),
    })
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

    if (authUser.role !== "customer" && authUser.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createBookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid booking payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    if (authUser.role === "customer" && parsed.data.customerId !== authUser.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const existingBooking = await Booking.findOne({
      providerId: parsed.data.providerId,
      date: parsed.data.date,
      timeSlot: parsed.data.timeSlot,
      status: { $in: ["pending", "confirmed"] },
    })
      .select("_id")
      .lean<{ _id: unknown } | null>()

    if (existingBooking) {
      return NextResponse.json(
        {
          message:
            "This time slot is already booked for the selected provider. Please choose another time.",
        },
        { status: 409 }
      )
    }

    const users = await User.find({ _id: { $in: [parsed.data.customerId, parsed.data.providerId] } })
      .select("_id role avatar")
      .lean<Array<{ _id: unknown; role?: string; avatar?: string }>>()

    const customerAvatar =
      users.find((entry) => entry.role === "customer" && String(entry._id) === parsed.data.customerId)?.avatar ||
      parsed.data.customerAvatar ||
      ""

    const providerAvatar =
      users.find((entry) => entry.role === "provider" && String(entry._id) === parsed.data.providerId)?.avatar ||
      parsed.data.providerAvatar ||
      ""

    const newBooking = await Booking.create({
      ...parsed.data,
      customerAvatar,
      providerAvatar,
    })

    return NextResponse.json(
      { booking: toClientBooking(newBooking.toObject() as never) },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
