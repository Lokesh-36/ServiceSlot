import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { Booking } from "@/lib/models/booking"
import { Review } from "@/lib/models/review"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type CustomerProfileDoc = {
  _id: unknown
  name: string
  email: string
  phone: string
  location?: string
  avatar?: string
}

function toClientProfile(user: CustomerProfileDoc) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location || "",
    avatar: user.avatar || "",
  }
}

export async function GET() {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "customer") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const customer = await User.findOne({ _id: authUser.id, role: "customer" })
      .select("name email phone location avatar")
      .lean<CustomerProfileDoc | null>()

    if (!customer) {
      return NextResponse.json({ message: "Customer not found" }, { status: 404 })
    }

    await Promise.all([
      Booking.updateMany(
        { customerId: authUser.id },
        {
          customerName: customer.name,
          customerPhone: customer.phone,
          customerAvatar: customer.avatar || "",
        }
      ),
      Review.updateMany(
        { customerId: authUser.id },
        {
          customerName: customer.name,
        }
      ),
    ])

    return NextResponse.json({ profile: toClientProfile(customer) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "customer") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = (await request.json()) as {
      name?: string
      phone?: string
      location?: string
      avatar?: string
    }

    const update: Record<string, unknown> = {}

    if (typeof body.name === "string") update.name = body.name.trim()
    if (typeof body.phone === "string") {
      const phone = body.phone.trim()
      if (!/^\d{10}$/.test(phone)) {
        return NextResponse.json(
          { message: "Phone number must be exactly 10 digits" },
          { status: 400 }
        )
      }
      update.phone = phone
    }
    if (typeof body.location === "string") update.location = body.location.trim()
    if (typeof body.avatar === "string") update.avatar = body.avatar.trim()

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 })
    }

    await connectToDatabase()

    const customer = await User.findOneAndUpdate(
      { _id: authUser.id, role: "customer" },
      update,
      { new: true }
    )
      .select("name email phone location avatar")
      .lean<CustomerProfileDoc | null>()

    if (!customer) {
      return NextResponse.json({ message: "Customer not found" }, { status: 404 })
    }

    await Promise.all([
      Booking.updateMany(
        { customerId: authUser.id },
        {
          customerName: customer.name,
          customerPhone: customer.phone,
          customerAvatar: customer.avatar || "",
        }
      ),
      Review.updateMany(
        { customerId: authUser.id },
        {
          customerName: customer.name,
        }
      ),
    ])

    return NextResponse.json({ profile: toClientProfile(customer) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
