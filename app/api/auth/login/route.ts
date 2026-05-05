import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import {
  AUTH_COOKIE_NAME,
  comparePassword,
  getAuthCookieConfig,
  signAuthToken,
} from "@/lib/auth"
import { loginSchema } from "@/lib/validators/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = loginSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid login data", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const { email, password } = parsed.data
    const normalizedEmail = email.toLowerCase()
    const user = await User.findOne({ email: normalizedEmail })

    if (!user) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
    }

    // Legacy/invalid records without password hash should not crash login flow.
    if (typeof user.passwordHash !== "string" || user.passwordHash.length === 0) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
    }

    if (!user.isEmailVerified) {
      return NextResponse.json(
        { message: "Please verify your email with OTP before logging in." },
        { status: 403 }
      )
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash)
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
    }

    const token = signAuthToken({ userId: String(user._id), role: user.role })

    const response = NextResponse.json({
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

    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieConfig())
    return response
  } catch (error) {
    console.error("Login API error:", error)

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        {
          message:
            error instanceof Error ? error.message : "Internal server error",
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
