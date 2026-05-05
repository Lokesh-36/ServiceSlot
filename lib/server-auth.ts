import { cookies } from "next/headers"
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth"
import { connectToDatabase } from "@/lib/db"
import { User, type IUser } from "@/lib/models/user"

export type AuthenticatedUser = {
  id: string
  name: string
  email: string
  role: "customer" | "provider" | "admin"
  isSuperAdmin: boolean
  phone: string
  location?: string
  serviceCategory?: string
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value
  if (!token) {
    return null
  }

  let payload: { userId: string; role: "customer" | "provider" | "admin" }
  try {
    payload = verifyAuthToken(token)
  } catch {
    return null
  }

  await connectToDatabase()

  const user = await User.findById(payload.userId).lean<IUser | null>()
  if (!user) {
    return null
  }

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isSuperAdmin: Boolean(user.isSuperAdmin),
    phone: user.phone,
    location: user.location,
    serviceCategory: user.serviceCategory,
  }
}
