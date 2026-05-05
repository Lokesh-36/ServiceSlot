import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Booking } from "@/lib/models/booking"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { updateBookingStatusSchema } from "@/lib/validators/booking"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ bookingId: string }>
}

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled"

function isValidTransition(currentStatus: BookingStatus, nextStatus: BookingStatus) {
  if (currentStatus === nextStatus) {
    return true
  }

  if (currentStatus === "pending") {
    return nextStatus === "confirmed" || nextStatus === "cancelled"
  }

  if (currentStatus === "confirmed") {
    return nextStatus === "completed" || nextStatus === "cancelled"
  }

  return false
}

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

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    const { bookingId } = await context.params
    if (!bookingId) {
      return NextResponse.json({ message: "Booking id is required" }, { status: 400 })
    }

    const body = await request.json()
    const parsed = updateBookingStatusSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid status payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const booking = await Booking.findById(bookingId)
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 })
    }

    const isAdmin = authUser.role === "admin"
    const isCustomer = authUser.role === "customer" && booking.customerId === authUser.id
    const isProvider =
      authUser.role === "provider" &&
      (booking.providerId === authUser.id || booking.providerName === authUser.name)

    if (!isAdmin && !isCustomer && !isProvider) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const nextStatus = parsed.data.status as BookingStatus
    const currentStatus = booking.status as BookingStatus

    if (isCustomer) {
      const isCustomerCancelling = nextStatus === "cancelled"
      const isCustomerCompleting = nextStatus === "completed"

      if (!isCustomerCancelling && !isCustomerCompleting) {
        return NextResponse.json(
          { message: "Customers can only cancel or complete bookings" },
          { status: 403 }
        )
      }

      if (isCustomerCancelling && booking.status !== "pending" && booking.status !== "confirmed") {
        return NextResponse.json(
          { message: "Only pending or confirmed bookings can be cancelled by customers" },
          { status: 403 }
        )
      }

      if (isCustomerCompleting && booking.status !== "confirmed") {
        return NextResponse.json(
          { message: "Only confirmed bookings can be marked completed by customers" },
          { status: 403 }
        )
      }
    }

    if (!isValidTransition(currentStatus, nextStatus)) {
      return NextResponse.json(
        {
          message: `Invalid status transition from ${currentStatus} to ${nextStatus}`,
        },
        { status: 400 }
      )
    }

    if (isProvider) {
      const providerAllowedStatuses: BookingStatus[] = ["confirmed", "cancelled"]
      if (!providerAllowedStatuses.includes(nextStatus)) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 })
      }
    }

    booking.status = nextStatus
    await booking.save()

    return NextResponse.json({ booking: toClientBooking(booking.toObject() as never) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
