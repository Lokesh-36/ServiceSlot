import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { verifySignupOtpSchema } from "@/lib/validators/auth"
import { hashOtp } from "@/lib/reset-token"
import { AUTH_COOKIE_NAME, getAuthCookieConfig, signAuthToken } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = verifySignupOtpSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const otpHash = hashOtp(parsed.data.otp)

    const user = await User.findOne({
      email: parsed.data.email,
      signupOtpHash: otpHash,
      signupOtpExpiresAt: { $gt: new Date() },
    })

    if (!user) {
      return NextResponse.json({ message: "Invalid or expired OTP" }, { status: 400 })
    }

    if (user.role === "provider") {
      const hasProfilePhoto = typeof user.avatar === "string" && user.avatar.trim().length > 0

      if (!hasProfilePhoto) {
        return NextResponse.json(
          {
            message: "Provider account requires profile photo before verification.",
          },
          { status: 400 }
        )
      }
    }

    user.isEmailVerified = true
    user.signupOtpHash = undefined
    user.signupOtpExpiresAt = undefined
    await user.save()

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
    console.error("Verify signup OTP API error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
