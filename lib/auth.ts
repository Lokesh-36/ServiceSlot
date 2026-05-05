import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export type AuthPayload = {
  userId: string
  role: "customer" | "provider" | "admin"
}

function getJwtSecret(): jwt.Secret {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables")
  }

  return secret
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export async function comparePassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash)
}

export function signAuthToken(payload: AuthPayload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: "7d",
  })
}

export function verifyAuthToken(token: string) {
  const decoded = jwt.verify(token, getJwtSecret())

  if (typeof decoded !== "object" || !decoded || !("userId" in decoded) || !("role" in decoded)) {
    throw new Error("Invalid token payload")
  }

  const role = decoded.role
  if (role !== "customer" && role !== "provider" && role !== "admin") {
    throw new Error("Invalid user role in token")
  }

  return {
    userId: String(decoded.userId),
    role,
  }
}

export const AUTH_COOKIE_NAME = "serviceslot_token"

export function getAuthCookieConfig() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  }
}
