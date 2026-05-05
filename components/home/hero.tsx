"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Clock, Shield } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      
      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <div className="reveal-up mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary" style={{ ["--delay" as string]: "40ms" }}>
              <Star className="h-4 w-4 fill-primary" />
              Trusted by 50,000+ customers
            </div>
            
            <h1 className="reveal-up text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl" style={{ ["--delay" as string]: "120ms" }}>
              Expert Home Services at Your{" "}
              <span className="text-primary">Doorstep</span>
            </h1>
            
            <p className="reveal-up mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground lg:mx-0" style={{ ["--delay" as string]: "220ms" }}>
              Book verified professionals for all your home service needs. From electricians to plumbers, 
              get quality service with transparent pricing and real-time tracking.
            </p>

            <div className="reveal-up mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start" style={{ ["--delay" as string]: "300ms" }}>
              <Link href="/signup">
                <Button size="lg" className="w-full px-8 sm:w-auto">
                  Book a Service
                </Button>
              </Link>
              <Link href="/signup?role=provider">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Become a Provider
                </Button>
              </Link>
            </div>

            <div className="reveal-up mt-12 grid grid-cols-3 gap-6" style={{ ["--delay" as string]: "380ms" }}>
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center gap-2 lg:justify-start">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold text-foreground">100+</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Service Areas</p>
              </div>
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center gap-2 lg:justify-start">
                  <Clock className="h-5 w-5 text-accent" />
                  <span className="text-2xl font-bold text-foreground">30 min</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Avg. Response</p>
              </div>
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center gap-2 lg:justify-start">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold text-foreground">5000+</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Verified Pros</p>
              </div>
            </div>
          </div>

          <div className="hero-float reveal-up relative hidden lg:block" style={{ ["--delay" as string]: "260ms" }}>
            <div className="relative mx-auto aspect-square max-w-lg">
              <div className="hero-glow absolute inset-0 rounded-3xl bg-primary/5" />
              <div className="absolute -right-4 -top-4 h-72 w-72 rounded-2xl bg-card shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=400&fit=crop"
                  alt="Electrician at work"
                  className="h-full w-full rounded-2xl object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 h-56 w-56 rounded-2xl bg-card shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300&h=300&fit=crop"
                  alt="Cleaning service"
                  className="h-full w-full rounded-2xl object-cover"
                />
              </div>
              <div className="absolute bottom-20 right-0 rounded-xl bg-card p-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20">
                    <Star className="h-5 w-5 fill-accent text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">4.9 Rating</p>
                    <p className="text-xs text-muted-foreground">Based on 10k+ reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
