import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { User } from "@/lib/models/user"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

const validDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

type DayName = (typeof validDays)[number]

type AvailabilityByDay = Record<DayName, string[]>

function normalizeAvailabilityByDay(input: unknown): AvailabilityByDay {
  const safeInput = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {}

  const normalized = Object.fromEntries(
    validDays.map((day) => {
      const value = safeInput[day]
      const slots = Array.isArray(value)
        ? Array.from(
            new Set(
              value
                .filter((slot): slot is string => typeof slot === "string")
                .map((slot) => slot.trim())
                .filter((slot) => slot.length > 0)
            )
          ).sort()
        : []
      return [day, slots]
    })
  ) as AvailabilityByDay

  return normalized
}

function flattenAvailability(availabilityByDay: AvailabilityByDay) {
  return Array.from(new Set(Object.values(availabilityByDay).flat())).sort()
}

export async function GET() {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "provider") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await connectToDatabase()

    const provider = await User.findOne({ _id: authUser.id, role: "provider" })
      .select("availability availabilityByDay")
      .lean<
        | {
            availability?: string[]
            availabilityByDay?: unknown
          }
        | null
      >()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    const availabilityByDay = normalizeAvailabilityByDay(provider.availabilityByDay)
    const availability =
      provider.availability && provider.availability.length > 0
        ? provider.availability
        : flattenAvailability(availabilityByDay)

    return NextResponse.json({ availability, availabilityByDay })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "provider") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = (await request.json()) as { availabilityByDay?: unknown }
    if (typeof body.availabilityByDay !== "object" || body.availabilityByDay === null) {
      return NextResponse.json({ message: "Invalid availability payload" }, { status: 400 })
    }

    const availabilityByDay = normalizeAvailabilityByDay(body.availabilityByDay)
    const availability = flattenAvailability(availabilityByDay)

    await connectToDatabase()

    const provider = await User.findOneAndUpdate(
      { _id: authUser.id, role: "provider" },
      { availabilityByDay, availability },
      { new: true }
    )
      .select("availability availabilityByDay")
      .lean<
        | {
            availability?: string[]
            availabilityByDay?: unknown
          }
        | null
      >()

    if (!provider) {
      return NextResponse.json({ message: "Provider not found" }, { status: 404 })
    }

    return NextResponse.json({
      availability: provider.availability || availability,
      availabilityByDay: normalizeAvailabilityByDay(provider.availabilityByDay),
    })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
