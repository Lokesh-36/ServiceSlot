import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ providerId: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const { providerId } = await context.params
    if (!providerId) {
      return NextResponse.json({ message: "Provider id is required" }, { status: 400 })
    }

    const body = (await request.json()) as {
      status?: "verified" | "rejected"
    }

    if (body.status !== "verified" && body.status !== "rejected") {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 })
    }

    await connectToDatabase()

    const provider = await User.findOne({ _id: providerId, role: "provider" }).lean<
      | {
          _id: unknown
          name: string
          email: string
          providerGovIdDocumentUrl?: string
        }
      | null
    >()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    if (!provider.providerGovIdDocumentUrl) {
      return NextResponse.json(
        { message: "Provider has not uploaded gov ID details yet" },
        { status: 400 }
      )
    }

    const update: Record<string, unknown> = {
      providerGovIdStatus: body.status,
      providerGovIdVerifiedAt: new Date(),
    }

    if (body.status === "verified") {
      update.providerVerified = true
      update.providerStatus = "active"
    } else {
      update.providerVerified = false
      update.providerStatus = "inactive"
    }

    const updatedProvider = await User.findOneAndUpdate(
      { _id: providerId, role: "provider" },
      update,
      { new: true }
    ).lean<
      | {
          _id: unknown
          name: string
          email: string
          providerGovIdStatus?: "pending" | "verified" | "rejected"
          providerVerified?: boolean
          providerStatus?: "active" | "inactive"
        }
      | null
    >()

    if (!updatedProvider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({
      provider: {
        id: String(updatedProvider._id),
        name: updatedProvider.name,
        email: updatedProvider.email,
        govIdStatus: updatedProvider.providerGovIdStatus || "pending",
        verified: updatedProvider.providerVerified ?? false,
        status: updatedProvider.providerStatus ?? "inactive",
      },
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
