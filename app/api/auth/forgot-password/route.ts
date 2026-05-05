import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { forgotPasswordSchema } from "@/lib/validators/auth"
import { createOtp } from "@/lib/reset-token"
import { sendForgotPasswordOtpEmail } from "@/lib/mailer"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = forgotPasswordSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const user = await User.findOne({ email: parsed.data.email })
    if (!user || !user.isEmailVerified) {
      return NextResponse.json({ message: "If an account exists, an OTP has been sent." })
    }

    const { otp, otpHash, expiresAt } = createOtp()

    user.forgotPasswordOtpHash = otpHash
    user.forgotPasswordOtpExpiresAt = expiresAt
    await user.save()

    const mailResult = await sendForgotPasswordOtpEmail(user.email, otp)

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        message: "If an account exists, an OTP has been sent.",
        devOtp: mailResult.delivered ? undefined : mailResult.devOtp,
      })
    }

    return NextResponse.json({ message: "If an account exists, an OTP has been sent." })
  } catch (error) {
    console.error("Forgot password API error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
