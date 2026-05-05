import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ providerId: string }>
}

function toClientProvider(provider: {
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
  providerGovIdType?: string
  providerGovIdNumber?: string
  providerGovIdDocumentUrl?: string
  providerGovIdStatus?: "pending" | "verified" | "rejected"
}) {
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
    status: provider.providerStatus || "inactive",
    govIdType: provider.providerGovIdType || "",
    govIdNumber: provider.providerGovIdNumber || "",
    govIdDocumentUrl: provider.providerGovIdDocumentUrl || "",
    govIdStatus: provider.providerGovIdStatus || "pending",
  }
}

async function requireAdmin() {
  const authUser = await getAuthenticatedUser()
  if (!authUser) {
    return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
  }

  if (authUser.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 })
  }

  return null
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const guardResponse = await requireAdmin()
    if (guardResponse) {
      return guardResponse
    }

    const { providerId } = await context.params
    if (!providerId) {
      return NextResponse.json({ message: "Provider id is required" }, { status: 400 })
    }

    await connectToDatabase()

    const provider = await User.findOne({ _id: providerId, role: "provider" })
      .select(
        "name email phone location serviceCategory providerRating providerReviews providerExperience about availability availabilityByDay providerPricePerHour avatar providerVerified providerStatus providerGovIdType providerGovIdNumber providerGovIdDocumentUrl providerGovIdStatus"
      )
      .lean<
        | {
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
            providerGovIdType?: string
            providerGovIdNumber?: string
            providerGovIdDocumentUrl?: string
            providerGovIdStatus?: "pending" | "verified" | "rejected"
          }
        | null
      >()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({ provider: toClientProvider(provider) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const guardResponse = await requireAdmin()
    if (guardResponse) {
      return guardResponse
    }

    const { providerId } = await context.params
    if (!providerId) {
      return NextResponse.json({ message: "Provider id is required" }, { status: 400 })
    }

    await connectToDatabase()

    const deletedProvider = await User.findOneAndDelete({ _id: providerId, role: "provider" }).lean<
      | {
          _id: unknown
          name: string
          email: string
        }
      | null
    >()

    if (!deletedProvider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({
      provider: {
        id: String(deletedProvider._id),
        name: deletedProvider.name,
        email: deletedProvider.email,
      },
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
