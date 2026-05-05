"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export type UserRole = "customer" | "provider" | "admin"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  location?: string
  serviceCategory?: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (data: SignupData) => Promise<{
    success: boolean
    error?: string
    requiresVerification?: boolean
    email?: string
    devOtp?: string
  }>
  verifySignupOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  isLoading: boolean
}

interface SignupData {
  name: string
  email: string
  password: string
  role: UserRole
  phone: string
  location?: string
  serviceCategory?: string
  avatar?: string
  providerGovIdType?: "aadhaar" | "pan" | "driving_license" | "passport" | "voter_id"
  providerGovIdNumber?: string
  providerGovIdDocumentUrl?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function parseApiError(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = payload.message
    if (typeof message === "string" && message.trim().length > 0) {
      return message
    }
  }

  return fallback
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadSession = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (!response.ok) {
          setUser(null)
          return
        }

        const payload = (await response.json()) as { user?: User }
        setUser(payload.user ?? null)
      } catch {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    void loadSession()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const payload = (await response.json()) as { user?: User; message?: string }

      if (!response.ok || !payload.user) {
        return {
          success: false,
          error: parseApiError(payload, "Invalid email or password"),
        }
      }

      setUser(payload.user)
      return { success: true }
    } catch {
      return { success: false, error: "Unable to login. Please try again." }
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (data: SignupData) => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const payload = (await response.json()) as {
        message?: string
        requiresVerification?: boolean
        email?: string
        devOtp?: string
      }

      if (!response.ok) {
        return {
          success: false,
          error: parseApiError(payload, "Signup failed"),
        }
      }

      return {
        success: true,
        requiresVerification: payload.requiresVerification,
        email: payload.email,
        devOtp: payload.devOtp,
      }
    } catch {
      return { success: false, error: "Unable to signup. Please try again." }
    } finally {
      setIsLoading(false)
    }
  }

  const verifySignupOtp = async (email: string, otp: string) => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/verify-signup-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      })

      const payload = (await response.json()) as { user?: User; message?: string }

      if (!response.ok || !payload.user) {
        return {
          success: false,
          error: parseApiError(payload, "OTP verification failed"),
        }
      }

      setUser(payload.user)
      return { success: true }
    } catch {
      return { success: false, error: "Unable to verify OTP. Please try again." }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      })
    } catch {
      // Ignore network failures and clear client state anyway.
    }

    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, verifySignupOtp, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
