"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Service } from "@/lib/services-data"
import { Zap, Droplets, Sparkles, Wind, Hammer, Paintbrush, Bug, Wrench, ArrowRight } from "lucide-react"
import Image from "next/image"

const iconMap: Record<string, React.ElementType> = {
  Zap,
  Droplets,
  Sparkles,
  Wind,
  Hammer,
  Paintbrush,
  Bug,
  Wrench
}

export function Services() {
  const [services, setServices] = useState<Service[]>([])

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
        // Keep homepage usable if service fetch fails.
      }
    }

    void loadServices()
  }, [])

  return (
    <section id="services" className="bg-secondary/30 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="reveal-up text-3xl font-bold tracking-tight text-foreground sm:text-4xl" style={{ ["--delay" as string]: "80ms" }}>
            Our Popular Services
          </h2>
          <p className="reveal-up mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground" style={{ ["--delay" as string]: "160ms" }}>
            From quick repairs to complete home makeovers, we have got you covered with our expert professionals.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon] || Wrench
            return (
              <Link key={service.id} href="/signup">
                <Card className="interactive-card reveal-up group h-full cursor-pointer overflow-hidden border-border/50 bg-card" style={{ ["--delay" as string]: `${120 + index * 45}ms` }}>
                  <div className="relative h-40 overflow-hidden">
                    <Image
                      src={service.image}
                      alt={service.name}
                      fill
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-card/90 to-transparent" />
                    <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                      <Icon className="h-5 w-5 text-primary-foreground" />
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-lg font-semibold text-foreground">{service.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{service.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-primary">
                        Starting at Rs.{service.basePrice}
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
