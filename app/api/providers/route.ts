import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type ProviderDoc = {
  _id: unknown
  name: string
  email: string
  phone: string
  location?: string
  serviceCategory?: string
  providerRating?: number
  providerReviews?: number
  providerExperience?: string
  about?: string
  availability?: string[]
  availabilityByDay?: unknown
  providerPricePerHour?: number
  avatar?: string
  providerVerified?: boolean
  providerStatus?: "active" | "inactive"
  providerGovIdType?: "aadhaar" | "pan" | "driving_license" | "passport" | "voter_id"
  providerGovIdNumber?: string
  providerGovIdDocumentUrl?: string
  providerGovIdStatus?: "pending" | "verified" | "rejected"
}

function toClientProvider(provider: ProviderDoc) {
  return {
    id: String(provider._id),
    name: provider.name,
    email: provider.email,
    phone: provider.phone,
    location: provider.location || "",
    serviceCategory: provider.serviceCategory || "",
    rating: provider.providerRating ?? 0,
    reviews: provider.providerReviews ?? 0,
    experience: provider.providerExperience || "0 years",
    about: provider.about || "",
    availability: provider.availability || [],
    availabilityByDay:
      typeof provider.availabilityByDay === "object" && provider.availabilityByDay !== null
        ? provider.availabilityByDay
        : {},
    pricePerHour: provider.providerPricePerHour ?? 0,
    avatar: provider.avatar || "",
    verified: provider.providerVerified ?? false,
    status: provider.providerVerified ? "active" : "inactive",
    govIdType: provider.providerGovIdType || "",
    govIdNumber: provider.providerGovIdNumber || "",
    govIdDocumentUrl: provider.providerGovIdDocumentUrl || "",
    govIdStatus: provider.providerGovIdStatus || "pending",
  }
}

export async function GET(request: Request) {
  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const scope = searchParams.get("scope")
    const category = searchParams.get("category")?.trim()
    const location = searchParams.get("location")?.trim()
    const search = searchParams.get("search")?.trim()

    const query: Record<string, unknown> = { role: "provider" }

    if (category) {
      query.serviceCategory = category
    }

    if (location) {
      query.location = { $regex: location, $options: "i" }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { serviceCategory: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ]
    }

    const isAdminScope = scope === "admin"

    if (isAdminScope) {
      const authUser = await getAuthenticatedUser()
      if (!authUser) {
        return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
      }

      if (authUser.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 })
      }
    } else {
      // Backward-compatible: older provider records may not have providerStatus.
      query.providerStatus = { $ne: "inactive" }
      query.providerVerified = true
    }

    const providers = await User.find(query)
      .select(
        "name email phone location serviceCategory providerRating providerReviews providerExperience about availability availabilityByDay providerPricePerHour avatar providerVerified providerStatus providerGovIdType providerGovIdNumber providerGovIdDocumentUrl providerGovIdStatus"
      )
      .sort({ createdAt: -1 })
      .lean<ProviderDoc[]>()

    return NextResponse.json({ providers: providers.map(toClientProvider) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
