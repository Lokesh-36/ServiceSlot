"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  BarChart3, TrendingUp, Users, IndianRupee, Calendar, 
  ArrowUpRight, Zap, Droplets, Sparkles, Wind
} from "lucide-react"
import { Loader2 } from "lucide-react"

type AnalyticsData = {
  summary: {
    totalRevenue: number
    grossRevenue: number
    commissionRate: number
    revenueTrend: number
    totalBookings: number
    bookingsTrend: number
    activeCustomers: number
    customersTrend: number
    avgRating: number
  }
  monthlyData: Array<{ month: string; bookings: number; revenue: number }>
  topServices: Array<{ name: string; bookings: number; revenue: number }>
  topProviders: Array<{ providerId: string; providerName: string; completedJobs: number; revenue: number }>
  providerPerformance: Array<{
    providerId: string
    providerName: string
    serviceCategory: string
    completedJobs: number
    rating: number
    reviews: number
    revenue: number
  }>
}

export default function AdminAnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch("/api/admin/analytics", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as AnalyticsData & { message?: string }
        if (!response.ok) {
          setError(payload.message || "Unable to load analytics")
          return
        }

        setAnalyticsData(payload)
      } catch {
        setError("Unable to load analytics")
      } finally {
        setIsLoading(false)
      }
    }

    void loadAnalytics()
  }, [])

  const maxBookings = useMemo(() => {
    if (!analyticsData || analyticsData.monthlyData.length === 0) {
      return 1
    }

    return Math.max(...analyticsData.monthlyData.map((d) => d.bookings), 1)
  }, [analyticsData])

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading analytics...
        </div>
      </div>
    )
  }

  if (!analyticsData) {
    return (
      <div className="p-4 lg:p-8">
        <Card className="border-border/50">
          <CardContent className="py-8 text-center text-sm text-destructive">
            {error || "Unable to load analytics"}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Analytics</h1>
        <p className="mt-1 text-muted-foreground">Platform performance metrics and insights</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <IndianRupee className="h-6 w-6" />
              </div>
              <span className="flex items-center gap-1 text-sm text-accent">
                <ArrowUpRight className="h-4 w-4" />
                {analyticsData.summary.revenueTrend > 0 ? "+" : ""}{analyticsData.summary.revenueTrend}%
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-foreground">Rs.{analyticsData.summary.totalRevenue.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Platform Revenue ({analyticsData.summary.commissionRate}% commission)</p>
            <p className="text-xs text-muted-foreground">Gross Booking Value: Rs.{analyticsData.summary.grossRevenue.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Calendar className="h-6 w-6" />
              </div>
              <span className="flex items-center gap-1 text-sm text-accent">
                <ArrowUpRight className="h-4 w-4" />
                {analyticsData.summary.bookingsTrend > 0 ? "+" : ""}{analyticsData.summary.bookingsTrend}%
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-foreground">{analyticsData.summary.totalBookings}</p>
            <p className="text-sm text-muted-foreground">Total Bookings</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-3/10 text-chart-3">
                <Users className="h-6 w-6" />
              </div>
              <span className="flex items-center gap-1 text-sm text-accent">
                <ArrowUpRight className="h-4 w-4" />
                {analyticsData.summary.customersTrend > 0 ? "+" : ""}{analyticsData.summary.customersTrend}%
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-foreground">{analyticsData.summary.activeCustomers}</p>
            <p className="text-sm text-muted-foreground">Active Customers</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <TrendingUp className="h-6 w-6" />
              </div>
              <span className="flex items-center gap-1 text-sm text-accent">
                <ArrowUpRight className="h-4 w-4" />
                +8%
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-foreground">{analyticsData.summary.avgRating.toFixed(1)}</p>
            <p className="text-sm text-muted-foreground">Avg. Rating</p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Monthly Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 items-end justify-between gap-2">
              {analyticsData.monthlyData.map((data) => (
                <div key={data.month} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-lg bg-primary transition-all hover:bg-primary/80"
                    style={{ height: `${(data.bookings / maxBookings) * 180}px` }}
                  />
                  <span className="text-xs text-muted-foreground">{data.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              Top Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.topServices.slice(0, 4).map((service, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {index === 0 && <Zap className="h-5 w-5" />}
                    {index === 1 && <Droplets className="h-5 w-5" />}
                    {index === 2 && <Sparkles className="h-5 w-5" />}
                    {index === 3 && <Wind className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{service.name}</span>
                      <span className="text-sm text-accent">Rs.{service.revenue.toLocaleString()}</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min((service.bookings / maxBookings) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">{service.bookings}</p>
                    <p className="text-xs text-muted-foreground">bookings</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Provider Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Provider</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Service</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Jobs</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Rating</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.providerPerformance.map((provider) => (
                  <tr key={provider.providerId} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                          {provider.providerName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-foreground">{provider.providerName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">{provider.serviceCategory || "-"}</td>
                    <td className="px-4 py-3 text-foreground">{provider.completedJobs}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-foreground">
                        <TrendingUp className="h-4 w-4 text-accent" />
                        {provider.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      Rs.{provider.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
