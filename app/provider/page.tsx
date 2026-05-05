"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/bookings-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, Clock, CheckCircle, XCircle, IndianRupee, 
  TrendingUp, Star, ArrowRight, User
} from "lucide-react"

export default function ProviderDashboard() {
  const defaultAvatar =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=face"
  const { user } = useAuth()
  const { bookings, updateBookingStatus } = useBookings()
  const [averageRating, setAverageRating] = useState(0)
  
  const providerBookings = bookings.filter((b) => b.providerId === user?.id)
  
  const pendingBookings = providerBookings.filter(b => b.status === "pending")
  const confirmedBookings = providerBookings.filter(b => b.status === "confirmed")
  const completedBookings = providerBookings.filter(b => b.status === "completed")
  const totalEarnings = completedBookings.reduce((acc, b) => acc + b.totalAmount, 0)

  useEffect(() => {
    const loadLiveRating = async () => {
      try {
        const response = await fetch("/api/reviews?scope=provider-me", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as {
          summary?: { averageRating?: number }
        }

        if (!response.ok) {
          return
        }

        setAverageRating(payload.summary?.averageRating ?? 0)
      } catch {
        // Keep dashboard usable if metrics request fails.
      }
    }

    if (user?.id) {
      void loadLiveRating()
    }
  }, [user?.id])

  const stats = [
    { label: "Pending", value: pendingBookings.length, icon: Clock, color: "text-chart-3", bg: "bg-chart-3/10" },
    { label: "Confirmed", value: confirmedBookings.length, icon: Calendar, color: "text-accent", bg: "bg-accent/10" },
    { label: "Completed", value: completedBookings.length, icon: CheckCircle, color: "text-primary", bg: "bg-primary/10" },
    { label: "Earnings", value: `Rs.${totalEarnings}`, icon: IndianRupee, color: "text-accent", bg: "bg-accent/10" },
  ]

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
          Welcome, {user?.name || "Provider"}!
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your bookings and grow your business
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50">
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-chart-3" />
              Pending Requests
            </CardTitle>
            <Link href="/provider/bookings">
              <Button variant="ghost" size="sm" className="gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Clock className="mb-2 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No pending requests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingBookings.slice(0, 3).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={booking.customerAvatar || defaultAvatar}
                        alt={booking.customerName}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-foreground">{booking.customerName}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.serviceName} - {booking.date}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => updateBookingStatus(booking.id, "cancelled")}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateBookingStatus(booking.id, "confirmed")}
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-accent" />
              Today&apos;s Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            {confirmedBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="mb-2 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No appointments today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {confirmedBookings.slice(0, 3).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20">
                        <Calendar className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{booking.customerName}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.timeSlot} - {booking.address.split(",")[0]}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-muted px-3 py-1.5 text-xs text-muted-foreground">
                      Waiting for customer completion
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-lg bg-muted p-4 text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-accent text-accent" />
                <span className="text-2xl font-bold text-foreground">{averageRating.toFixed(1)}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Average Rating</p>
            </div>
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{completedBookings.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Jobs Completed</p>
            </div>
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-2xl font-bold text-foreground">95%</p>
              <p className="mt-1 text-sm text-muted-foreground">Response Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
