import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Service } from "@/lib/models/service"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { services as defaultServices } from "@/lib/services-data"

export const runtime = "nodejs"

type ClientService = {
  _id: unknown
  name: string
  description: string
  icon: string
  category: string
  basePrice: number
  image: string
  isActive?: boolean
}

function toClientService(service: ClientService) {
  return {
    id: String(service._id),
    name: service.name,
    description: service.description,
    icon: service.icon,
    category: service.category,
    basePrice: service.basePrice,
    image: service.image,
    isActive: service.isActive !== false,
  }
}

async function ensureDefaultServices() {
  const count = await Service.countDocuments({})
  if (count > 0) {
    return
  }

  await Service.insertMany(
    defaultServices.map((service) => ({
      name: service.name,
      description: service.description,
      icon: service.icon,
      category: service.category,
      basePrice: service.basePrice,
      image: service.image,
      isActive: true,
    }))
  )
}

export async function GET(request: Request) {
  try {
    await connectToDatabase()
    await ensureDefaultServices()

    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get("includeInactive") === "true"
    const category = searchParams.get("category")?.trim()

    const query: Record<string, unknown> = {}
    if (!includeInactive) {
      query.isActive = true
    }
    if (category) {
      query.category = category
    }

    const services = await Service.find(query)
      .sort({ name: 1 })
      .lean<ClientService[]>()

    return NextResponse.json({ services: services.map(toClientService) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser()
    if (!authUser) {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }

    if (authUser.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    const body = (await request.json()) as {
      name?: string
      description?: string
      icon?: string
      category?: string
      basePrice?: number
      image?: string
      isActive?: boolean
    }

    if (
      !body.name ||
      !body.description ||
      !body.icon ||
      !body.category ||
      typeof body.basePrice !== "number" ||
      !body.image
    ) {
      return NextResponse.json({ message: "Invalid service payload" }, { status: 400 })
    }

    await connectToDatabase()

    const service = await Service.create({
      name: body.name.trim(),
      description: body.description.trim(),
      icon: body.icon.trim(),
      category: body.category.trim(),
      basePrice: body.basePrice,
      image: body.image.trim(),
      isActive: body.isActive ?? true,
    })

    return NextResponse.json({ service: toClientService(service.toObject()) }, { status: 201 })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
