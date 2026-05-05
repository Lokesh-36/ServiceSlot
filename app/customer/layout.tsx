"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { CustomerSidebar } from "@/components/customer/sidebar"

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "customer")) {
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

  if (!user || user.role !== "customer") {
    return null
  }

  return (
    <div className="dashboard-layout flex min-h-screen bg-background">
      <CustomerSidebar />
      <main className="dashboard-main flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
