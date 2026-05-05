import { NextResponse } from "next/server"
import { z } from "zod"
import { connectToDatabase } from "@/lib/db"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { AdminSettings } from "@/lib/models/admin-settings"

export const runtime = "nodejs"

const settingsSchema = z.object({
  platformName: z.string().trim().min(2).max(120),
  supportEmail: z.string().trim().email(),
  supportPhone: z.string().trim().min(8).max(30),
  commissionRate: z.number().min(0).max(100),
  minBookingAmount: z.number().min(0),
  emailNotifications: z.boolean(),
  smsNotifications: z.boolean(),
  bookingNotifications: z.boolean(),
  providerVerificationNotifications: z.boolean(),
  autoApproveProviders: z.boolean(),
  maintenanceMode: z.boolean(),
  adminTwoFactorEnabled: z.boolean(),
  requireStrongPasswords: z.boolean(),
  sessionTimeoutMinutes: z.number().min(15).max(1440),
})

async function ensureAdmin() {
  const authUser = await getAuthenticatedUser()
  if (!authUser) {
    return { ok: false as const, response: NextResponse.json({ message: "Unauthenticated" }, { status: 401 }) }
  }

  if (authUser.role !== "admin") {
    return { ok: false as const, response: NextResponse.json({ message: "Forbidden" }, { status: 403 }) }
  }

  return { ok: true as const }
}

async function getOrCreateSettings() {
  return AdminSettings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { new: true, upsert: true }
  ).lean<{
    platformName: string
    supportEmail: string
    supportPhone: string
    commissionRate: number
    minBookingAmount: number
    emailNotifications: boolean
    smsNotifications: boolean
    bookingNotifications: boolean
    providerVerificationNotifications: boolean
    autoApproveProviders: boolean
    maintenanceMode: boolean
    adminTwoFactorEnabled: boolean
    requireStrongPasswords: boolean
    sessionTimeoutMinutes: number
  }>()
}

export async function GET() {
  try {
    const guard = await ensureAdmin()
    if (!guard.ok) {
      return guard.response
    }

    await connectToDatabase()
    const settings = await getOrCreateSettings()

    return NextResponse.json({ settings })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const guard = await ensureAdmin()
    if (!guard.ok) {
      return guard.response
    }

    const parsed = settingsSchema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid settings payload", issues: parsed.error.issues },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const updatedSettings = await AdminSettings.findOneAndUpdate(
      { key: "global" },
      { ...parsed.data, key: "global" },
      { new: true, upsert: true }
    ).lean<{
      platformName: string
      supportEmail: string
      supportPhone: string
      commissionRate: number
      minBookingAmount: number
      emailNotifications: boolean
      smsNotifications: boolean
      bookingNotifications: boolean
      providerVerificationNotifications: boolean
      autoApproveProviders: boolean
      maintenanceMode: boolean
      adminTwoFactorEnabled: boolean
      requireStrongPasswords: boolean
      sessionTimeoutMinutes: number
    }>()

    return NextResponse.json({ settings: updatedSettings })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
