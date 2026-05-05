import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

export async function GET() {
  try {
    const currentUser = await getAuthenticatedUser()

    if (!currentUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (currentUser.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const users = await User.find({})
      .select("name email phone location role isEmailVerified createdAt avatar")
      .sort({ createdAt: -1 })
      .lean<
        Array<{
          _id: unknown
          name: string
          email: string
          phone: string
          location?: string
          avatar?: string
          role: "customer" | "provider" | "admin"
          isEmailVerified: boolean
          createdAt: Date
        }>
      >()

    const adminCount = users.filter((user) => user.role === "admin").length

    return NextResponse.json({
      currentUserId: currentUser.id,
      currentUserIsSuperAdmin: currentUser.isSuperAdmin,
      adminCount,
      users: users.map((user) => ({
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        avatar: user.avatar || "",
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        joinedDate: user.createdAt,
      })),
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
