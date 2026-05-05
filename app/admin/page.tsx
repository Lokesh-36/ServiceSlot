"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Users, Briefcase, Calendar, IndianRupee, TrendingUp, 
  ArrowRight, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, Loader2
} from "lucide-react"

type DashboardData = {
  stats: {
    customers: { total: number; trend: number }
    providers: { total: number; trend: number }
    bookings: { total: number; trend: number }
    revenue: { total: number; grossTotal: number; commissionRate: number; trend: number }
  }
  statusCounts: {
    pending: number
    confirmed: number
    completed: number
    cancelled: number
  }
  platformOverview: {
    avgRating: number
    satisfactionRate: number
  }
  recentBookings: Array<{
    id: string
    customerName: string
    customerAvatar: string
    providerName: string
    providerAvatar: string
    serviceName: string
    status: "pending" | "confirmed" | "completed" | "cancelled"
    totalAmount: number
    createdAt: string
  }>
  topProviders: Array<{
    id: string
    name: string
    avatar: string
    serviceCategory: string
    rating: number
    reviews: number
  }>
}

export default function AdminDashboard() {
  const defaultAvatar =
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face"
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)

  useEffect(() => {
    const loadOverview = async () => {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch("/api/admin/overview", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as DashboardData & { message?: string }
        if (!response.ok) {
          setError(payload.message || "Unable to load dashboard")
          return
        }

        setDashboardData(payload)
      } catch {
        setError("Unable to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }

    void loadOverview()
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading dashboard...
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="p-4 lg:p-8">
        <Card className="border-border/50">
          <CardContent className="py-8 text-center text-sm text-destructive">
            {error || "Unable to load dashboard"}
          </CardContent>
        </Card>
      </div>
    )
  }

  const stats = [
    { 
      label: "Total Customers", 
      value: dashboardData.stats.customers.total, 
      icon: Users, 
      change: `${dashboardData.stats.customers.trend > 0 ? "+" : ""}${dashboardData.stats.customers.trend}%`,
      trend: dashboardData.stats.customers.trend >= 0 ? "up" : "down",
      color: "text-primary",
      bg: "bg-primary/10"
    },
    { 
      label: "Service Providers", 
      value: dashboardData.stats.providers.total, 
      icon: Briefcase, 
      change: `${dashboardData.stats.providers.trend > 0 ? "+" : ""}${dashboardData.stats.providers.trend}%`,
      trend: dashboardData.stats.providers.trend >= 0 ? "up" : "down",
      color: "text-accent",
      bg: "bg-accent/10"
    },
    { 
      label: "Total Bookings", 
      value: dashboardData.stats.bookings.total, 
      icon: Calendar, 
      change: `${dashboardData.stats.bookings.trend > 0 ? "+" : ""}${dashboardData.stats.bookings.trend}%`,
      trend: dashboardData.stats.bookings.trend >= 0 ? "up" : "down",
      color: "text-chart-3",
      bg: "bg-chart-3/10"
    },
    { 
      label: `Revenue (${dashboardData.stats.revenue.commissionRate}%)`, 
      value: `Rs.${dashboardData.stats.revenue.total.toLocaleString()}`,
      icon: IndianRupee, 
      change: `${dashboardData.stats.revenue.trend > 0 ? "+" : ""}${dashboardData.stats.revenue.trend}%`,
      trend: dashboardData.stats.revenue.trend >= 0 ? "up" : "down",
      color: "text-accent",
      bg: "bg-accent/10"
    },
  ]

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Overview of ServiceSlot platform performance
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.trend === "up" ? "text-accent" : "text-destructive"
                }`}>
                  {stat.trend === "up" ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {stat.change}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {stat.icon === IndianRupee && (
                  <p className="text-xs text-muted-foreground">
                    Gross: Rs.{dashboardData.stats.revenue.grossTotal.toLocaleString()}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Recent Bookings
            </CardTitle>
            <Link href="/admin/bookings">
              <Button variant="ghost" size="sm" className="gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Image
                      src={booking.customerAvatar || defaultAvatar}
                      alt={booking.customerName}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                    <p className="font-medium text-foreground">{booking.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.serviceName} - {booking.providerName}
                    </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">Rs.{booking.totalAmount}</p>
                    <span className={`inline-flex items-center gap-1 text-xs ${
                      booking.status === "completed" 
                        ? "text-accent" 
                        : booking.status === "pending"
                        ? "text-chart-3"
                        : booking.status === "confirmed"
                        ? "text-primary"
                        : "text-destructive"
                    }`}>
                      {booking.status === "completed" && <CheckCircle className="h-3 w-3" />}
                      {booking.status === "pending" && <Clock className="h-3 w-3" />}
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-accent" />
              Top Providers
            </CardTitle>
            <Link href="/admin/providers">
              <Button variant="ghost" size="sm" className="gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.topProviders.map((provider, index) => (
                <div key={provider.id} className="flex items-center gap-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                    {index + 1}
                  </span>
                  <Image
                    src={provider.avatar || defaultAvatar}
                    alt={provider.name}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{provider.name}</p>
                    <p className="text-sm capitalize text-muted-foreground">{provider.serviceCategory}</p>
                  </div>
                  <div className="text-right">
                    <p className="flex items-center gap-1 font-medium text-foreground">
                      <TrendingUp className="h-4 w-4 text-accent" />
                      {provider.rating}
                    </p>
                    <p className="text-sm text-muted-foreground">{provider.reviews} reviews</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Platform Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {dashboardData.statusCounts.completed}
              </p>
              <p className="text-sm text-muted-foreground">Completed Jobs</p>
            </div>
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {dashboardData.statusCounts.pending}
              </p>
              <p className="text-sm text-muted-foreground">Pending Approvals</p>
            </div>
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{dashboardData.platformOverview.avgRating.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">Avg. Rating</p>
            </div>
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{dashboardData.platformOverview.satisfactionRate}%</p>
              <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
