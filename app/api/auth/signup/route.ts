import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { hashPassword } from "@/lib/auth"
import { signupSchema } from "@/lib/validators/auth"
import { createOtp } from "@/lib/reset-token"
import { sendSignupOtpEmail } from "@/lib/mailer"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const requestedRole =
      typeof body === "object" && body !== null && "role" in body
        ? (body as { role?: unknown }).role
        : undefined

    // Defense-in-depth: never allow admin creation from public signup endpoint.
    if (requestedRole === "admin") {
      return NextResponse.json(
        { message: "Admin account cannot be created from signup." },
        { status: 403 }
      )
    }

    const parsed = signupSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid signup data", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const {
      email,
      password,
      role,
      name,
      phone,
      location,
      serviceCategory,
      avatar,
      providerGovIdType,
      providerGovIdNumber,
      providerGovIdDocumentUrl,
    } = parsed.data

    const existingUser = await User.findOne({ email })
    if (existingUser && existingUser.isEmailVerified) {
      return NextResponse.json({ message: "Email already registered" }, { status: 409 })
    }

    const { otp, otpHash, expiresAt } = createOtp()

    if (!existingUser) {
      const passwordHash = await hashPassword(password)

      await User.create({
        name,
        email,
        passwordHash,
        role,
        phone,
        location,
        serviceCategory: role === "provider" ? serviceCategory : undefined,
        providerVerified: role === "provider" ? false : undefined,
        providerStatus: role === "provider" ? "inactive" : undefined,
        providerRating: role === "provider" ? 0 : undefined,
        providerReviews: role === "provider" ? 0 : undefined,
        providerExperience: role === "provider" ? "0 years" : undefined,
        providerPricePerHour: role === "provider" ? 0 : undefined,
        providerGovIdType: role === "provider" ? providerGovIdType : undefined,
        providerGovIdNumber: role === "provider" ? providerGovIdNumber : undefined,
        providerGovIdDocumentUrl: role === "provider" ? providerGovIdDocumentUrl : undefined,
        providerGovIdStatus: role === "provider" ? "pending" : undefined,
        about:
          role === "provider"
            ? "Experienced professional providing quality home services."
            : undefined,
        availability: role === "provider" ? [] : undefined,
        availabilityByDay: role === "provider" ? {} : undefined,
        avatar: avatar || undefined,
        isEmailVerified: false,
        signupOtpHash: otpHash,
        signupOtpExpiresAt: expiresAt,
      })
    } else {
      const passwordHash = await hashPassword(password)

      existingUser.name = name
      existingUser.passwordHash = passwordHash
      existingUser.phone = phone
      existingUser.location = location
      existingUser.role = role
      existingUser.serviceCategory = role === "provider" ? serviceCategory : undefined
      existingUser.avatar = avatar || undefined

      if (role === "provider") {
        existingUser.providerVerified = false
        existingUser.providerStatus = "inactive"
        existingUser.providerGovIdType = providerGovIdType
        existingUser.providerGovIdNumber = providerGovIdNumber
        existingUser.providerGovIdDocumentUrl = providerGovIdDocumentUrl
        existingUser.providerGovIdStatus = "pending"
      } else {
        existingUser.providerVerified = undefined
        existingUser.providerStatus = undefined
      }

      existingUser.signupOtpHash = otpHash
      existingUser.signupOtpExpiresAt = expiresAt
      await existingUser.save()
    }

    const mailResult = await sendSignupOtpEmail(email, otp)

    return NextResponse.json(
      {
        message: "OTP sent to your email for verification.",
        requiresVerification: true,
        email,
        devOtp: process.env.NODE_ENV !== "production" ? mailResult.devOtp : undefined,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Signup API error:", error)

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        {
          message:
            error instanceof Error
              ? error.message
              : "Internal server error",
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
