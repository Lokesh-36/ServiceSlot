import { NextResponse } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

const demoteAdminSchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(["customer", "provider"]).optional().default("customer"),
})

export async function POST(request: Request) {
  try {
    const currentUser = await getAuthenticatedUser()

    if (!currentUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (!currentUser.isSuperAdmin) {
      return NextResponse.json(
        { message: "Only super admin can remove admin role" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const parsed = demoteAdminSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request data", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const targetUser = await User.findOne({ email: parsed.data.email })
    if (!targetUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    if (String(targetUser._id) === currentUser.id) {
      return NextResponse.json(
        { message: "You cannot demote your own admin account" },
        { status: 400 }
      )
    }

    if (targetUser.role !== "admin") {
      return NextResponse.json({ message: "User is not an admin" }, { status: 200 })
    }

    const adminCount = await User.countDocuments({ role: "admin" })
    if (adminCount <= 1) {
      return NextResponse.json(
        { message: "Cannot demote the last admin" },
        { status: 400 }
      )
    }

    targetUser.role = parsed.data.role
    await targetUser.save()

    return NextResponse.json({
      message: "Admin role removed successfully",
      user: {
        id: String(targetUser._id),
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
