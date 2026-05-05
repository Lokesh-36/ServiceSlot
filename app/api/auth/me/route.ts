import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { connectToDatabase } from "@/lib/db"
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth"
import { User } from "@/lib/models/user"

export const runtime = "nodejs"

export async function GET() {
  try {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value

    if (!token) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    const payload = verifyAuthToken(token)

    await connectToDatabase()
    const user = await User.findById(payload.userId).lean<{
      _id: unknown
      name: string
      email: string
      role: "customer" | "provider" | "admin"
      phone: string
      location?: string
      serviceCategory?: string
      avatar?: string
    } | null>()

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        serviceCategory: user.serviceCategory,
        avatar: user.avatar || "",
      },
    })
  } catch {
    return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
  }
}
