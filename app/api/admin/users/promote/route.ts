import { NextResponse } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

const promoteAdminSchema = z.object({
  email: z.string().trim().email(),
})

export async function POST(request: Request) {
  try {
    const currentUser = await getAuthenticatedUser()

    if (!currentUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (!currentUser.isSuperAdmin) {
      return NextResponse.json(
        { message: "Only super admin can promote users to admin" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const parsed = promoteAdminSchema.safeParse(body)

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

    if (!targetUser.isEmailVerified) {
      return NextResponse.json(
        { message: "User must verify email before admin promotion" },
        { status: 400 }
      )
    }

    if (targetUser.role === "admin") {
      return NextResponse.json({ message: "User is already admin" }, { status: 200 })
    }

    targetUser.role = "admin"
    await targetUser.save()

    return NextResponse.json({
      message: "User promoted to admin successfully",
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
