"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/bookings-context"
import { Service } from "@/lib/services-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, Clock, CheckCircle, AlertCircle, ArrowRight, 
  Zap, Droplets, Sparkles, Wind, Hammer, Paintbrush, Bug, Wrench 
} from "lucide-react"

const iconMap: Record<string, React.ElementType> = {
  Zap, Droplets, Sparkles, Wind, Hammer, Paintbrush, Bug, Wrench
}

export default function CustomerDashboard() {
  const { user } = useAuth()
  const { getBookingsByCustomer } = useBookings()
  const [services, setServices] = useState<Service[]>([])
  
  const userBookings = user ? getBookingsByCustomer(user.id) : []
  const upcomingBookings = userBookings.filter(b => b.status === "confirmed" || b.status === "pending")
  const completedBookings = userBookings.filter(b => b.status === "completed")

  useEffect(() => {
    const loadServices = async () => {
      try {
        const response = await fetch("/api/services", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { services?: Service[] }
        if (!response.ok) {
          return
        }

        setServices(payload.services || [])
      } catch {
        // Keep dashboard usable if service fetch fails.
      }
    }

    void loadServices()
  }, [])

  const stats = [
    { label: "Upcoming", value: upcomingBookings.length, icon: Calendar, color: "text-primary" },
    { label: "Completed", value: completedBookings.length, icon: CheckCircle, color: "text-accent" },
    { label: "Pending", value: userBookings.filter(b => b.status === "pending").length, icon: Clock, color: "text-chart-3" },
  ]

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
          Welcome back, {user?.name || "User"}!
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your home service bookings and find new services
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50">
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-muted ${stat.color}`}>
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

      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Quick Book Services</h2>
          <Link href="/customer/services">
            <Button variant="ghost" size="sm" className="gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.slice(0, 4).map((service) => {
            const Icon = iconMap[service.icon] || Wrench
            return (
              <Link key={service.id} href={`/customer/services?category=${service.category}`}>
                <Card className="group cursor-pointer border-border/50 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{service.name}</p>
                      <p className="text-sm text-muted-foreground">From Rs.{service.basePrice}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Recent Bookings</h2>
          <Link href="/customer/bookings">
            <Button variant="ghost" size="sm" className="gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        {userBookings.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-medium text-foreground">No bookings yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Start by browsing our services and booking your first appointment
              </p>
              <Link href="/customer/services" className="mt-4">
                <Button>Browse Services</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {userBookings.slice(0, 3).map((booking) => (
              <Card key={booking.id} className="border-border/50">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{booking.serviceName}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.date} at {booking.timeSlot} - {booking.providerName}
                    </p>
                  </div>
                  <div className={`rounded-full px-3 py-1 text-xs font-medium ${
                    booking.status === "confirmed" 
                      ? "bg-accent/20 text-accent" 
                      : booking.status === "pending"
                      ? "bg-chart-3/20 text-chart-3"
                      : booking.status === "completed"
                      ? "bg-primary/20 text-primary"
                      : "bg-destructive/20 text-destructive"
                  }`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
