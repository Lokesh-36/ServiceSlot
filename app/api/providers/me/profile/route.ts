import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { Booking } from "@/lib/models/booking"
import { Review } from "@/lib/models/review"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type ProviderProfileDoc = {
  _id: unknown
  name: string
  email: string
  phone: string
  location?: string
  serviceCategory?: string
  providerPricePerHour?: number
  providerExperience?: string
  about?: string
  avatar?: string
  providerRating?: number
  providerReviews?: number
  providerVerified?: boolean
  providerGovIdType?: "aadhaar" | "pan" | "driving_license" | "passport" | "voter_id"
  providerGovIdNumber?: string
  providerGovIdDocumentUrl?: string
  providerGovIdStatus?: "pending" | "verified" | "rejected"
}

function toClientProfile(provider: ProviderProfileDoc) {
  return {
    id: String(provider._id),
    name: provider.name,
    email: provider.email,
    phone: provider.phone,
    location: provider.location || "",
    serviceCategory: provider.serviceCategory || "",
    pricePerHour: provider.providerPricePerHour ?? 0,
    experience: provider.providerExperience || "0 years",
    about: provider.about || "",
    avatar: provider.avatar || "",
    rating: provider.providerRating ?? 0,
    reviews: provider.providerReviews ?? 0,
    verified: provider.providerVerified ?? false,
    govIdType: provider.providerGovIdType || "",
    govIdNumber: provider.providerGovIdNumber || "",
    govIdDocumentUrl: provider.providerGovIdDocumentUrl || "",
    govIdStatus: provider.providerGovIdStatus || "pending",
  }
}

export async function GET() {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "provider") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const provider = await User.findOne({ _id: authUser.id, role: "provider" })
      .select(
        "name email phone location serviceCategory providerPricePerHour providerExperience about avatar providerRating providerReviews providerVerified providerGovIdType providerGovIdNumber providerGovIdDocumentUrl providerGovIdStatus"
      )
      .lean<ProviderProfileDoc | null>()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    await Promise.all([
      Booking.updateMany(
        { providerId: authUser.id },
        {
          providerName: provider.name,
          providerPhone: provider.phone,
        }
      ),
      Review.updateMany(
        { providerId: authUser.id },
        {
          providerName: provider.name,
        }
      ),
    ])

    return NextResponse.json({ profile: toClientProfile(provider) })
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

    if (authUser.role !== "provider") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = (await request.json()) as {
      name?: string
      phone?: string
      location?: string
      serviceCategory?: string
      pricePerHour?: number
      experience?: string
      about?: string
      avatar?: string
      providerGovIdType?: "aadhaar" | "pan" | "driving_license" | "passport" | "voter_id"
      providerGovIdNumber?: string
      providerGovIdDocumentUrl?: string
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
    if (typeof body.serviceCategory === "string") update.serviceCategory = body.serviceCategory.trim()
    if (typeof body.pricePerHour === "number" && body.pricePerHour >= 0) {
      update.providerPricePerHour = body.pricePerHour
    }
    if (typeof body.experience === "string") update.providerExperience = body.experience.trim()
    if (typeof body.about === "string") update.about = body.about.trim()
    if (typeof body.avatar === "string") update.avatar = body.avatar.trim()
    if (typeof body.providerGovIdType === "string") update.providerGovIdType = body.providerGovIdType
    if (typeof body.providerGovIdNumber === "string") update.providerGovIdNumber = body.providerGovIdNumber.trim()
    if (typeof body.providerGovIdDocumentUrl === "string") {
      update.providerGovIdDocumentUrl = body.providerGovIdDocumentUrl.trim()
      update.providerGovIdStatus = "pending"
      update.providerVerified = false
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 })
    }

    await connectToDatabase()

    const provider = await User.findOneAndUpdate(
      { _id: authUser.id, role: "provider" },
      update,
      { new: true }
    )
      .select(
        "name email phone location serviceCategory providerPricePerHour providerExperience about avatar providerRating providerReviews providerVerified providerGovIdType providerGovIdNumber providerGovIdDocumentUrl providerGovIdStatus"
      )
      .lean<ProviderProfileDoc | null>()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({ profile: toClientProfile(provider) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
