"use client"

import { Search, CalendarCheck, Star, ThumbsUp } from "lucide-react"

const steps = [
  {
    icon: Search,
    title: "Choose a Service",
    description: "Browse our wide range of home services and select the one you need."
  },
  {
    icon: CalendarCheck,
    title: "Book an Appointment",
    description: "Select your preferred date, time slot and location for the service."
  },
  {
    icon: ThumbsUp,
    title: "Get It Done",
    description: "Our verified professional arrives and completes the job with quality."
  },
  {
    icon: Star,
    title: "Rate & Review",
    description: "Share your experience and help others find great service providers."
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="reveal-up text-3xl font-bold tracking-tight text-foreground sm:text-4xl" style={{ ["--delay" as string]: "80ms" }}>
            How It Works
          </h2>
          <p className="reveal-up mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground" style={{ ["--delay" as string]: "150ms" }}>
            Booking a service is simple and takes just a few minutes.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-border lg:block" />
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={index} className="interactive-card reveal-up relative rounded-2xl border border-transparent p-4 text-center" style={{ ["--delay" as string]: `${220 + index * 90}ms` }}>
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <step.icon className="h-7 w-7" />
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
