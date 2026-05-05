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

    const body = (await request.json()) as { verified?: boolean }
    if (typeof body.verified !== "boolean") {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 })
    }

    await connectToDatabase()

    const provider = await User.findOneAndUpdate(
      { _id: providerId, role: "provider" },
      {
        providerVerified: body.verified,
        providerStatus: body.verified ? "active" : "inactive",
      },
      { new: true }
    ).lean<
      | {
          _id: unknown
          name: string
          email: string
          providerVerified?: boolean
          providerStatus?: "active" | "inactive"
        }
      | null
    >()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({
      provider: {
        id: String(provider._id),
        name: provider.name,
        email: provider.email,
        verified: provider.providerVerified ?? false,
        status: provider.providerStatus ?? "inactive",
      },
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
