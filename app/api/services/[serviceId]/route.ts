import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { Service } from "@/lib/models/service"
import { getAuthenticatedUser } from "@/lib/server-auth"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ serviceId: string }>
}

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

async function requireAdmin() {
  const authUser = await getAuthenticatedUser()
  if (!authUser) {
    return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
  }

  if (authUser.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 })
  }

  return null
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const authError = await requireAdmin()
    if (authError) {
      return authError
    }

    const { serviceId } = await context.params
    if (!serviceId) {
      return NextResponse.json({ message: "Service id is required" }, { status: 400 })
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

    const update: Record<string, unknown> = {}
    if (typeof body.name === "string") update.name = body.name.trim()
    if (typeof body.description === "string") update.description = body.description.trim()
    if (typeof body.icon === "string") update.icon = body.icon.trim()
    if (typeof body.category === "string") update.category = body.category.trim()
    if (typeof body.basePrice === "number") update.basePrice = body.basePrice
    if (typeof body.image === "string") update.image = body.image.trim()
    if (typeof body.isActive === "boolean") update.isActive = body.isActive

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 })
    }

    await connectToDatabase()

    const service = await Service.findByIdAndUpdate(serviceId, update, { new: true }).lean<ClientService | null>()
    if (!service) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ service: toClientService(service) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const authError = await requireAdmin()
    if (authError) {
      return authError
    }

    const { serviceId } = await context.params
    if (!serviceId) {
      return NextResponse.json({ message: "Service id is required" }, { status: 400 })
    }

    await connectToDatabase()

    const service = await Service.findById(serviceId).lean<ClientService | null>()
    if (!service) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ service: toClientService(service) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const authError = await requireAdmin()
    if (authError) {
      return authError
    }

    const { serviceId } = await context.params
    if (!serviceId) {
      return NextResponse.json({ message: "Service id is required" }, { status: 400 })
    }

    await connectToDatabase()

    const service = await Service.findByIdAndDelete(serviceId).lean<ClientService | null>()

    if (!service) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ service: toClientService(service) })
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
