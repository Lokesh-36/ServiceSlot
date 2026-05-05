import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { resetPasswordSchema } from "@/lib/validators/auth"
import { hashPassword } from "@/lib/auth"
import { hashOtp } from "@/lib/reset-token"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = resetPasswordSchema.safeParse(body)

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
      forgotPasswordOtpHash: otpHash,
      forgotPasswordOtpExpiresAt: { $gt: new Date() },
    })

    if (!user || !user.isEmailVerified) {
      return NextResponse.json({ message: "Invalid or expired OTP" }, { status: 400 })
    }

    user.passwordHash = await hashPassword(parsed.data.password)
    user.forgotPasswordOtpHash = undefined
    user.forgotPasswordOtpExpiresAt = undefined

    await user.save()

    return NextResponse.json({ message: "Password reset successful" })
  } catch (error) {
    console.error("Reset password API error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
