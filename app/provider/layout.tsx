"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { ProviderSidebar } from "@/components/provider/sidebar"

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "provider")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!user || user.role !== "provider") {
    return null
  }

  return (
    <div className="dashboard-layout flex min-h-screen bg-background">
      <ProviderSidebar />
      <main className="dashboard-main flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
