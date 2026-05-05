"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Star, Quote } from "lucide-react"

const testimonials = [
  {
    name: "Priya Mehta",
    location: "Andheri, Mumbai",
    rating: 5,
    comment: "Excellent service! The electrician was punctual, professional, and fixed all my issues within an hour. Highly recommended!",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
    service: "Electrical Repair"
  },
  {
    name: "Amit Shah",
    location: "Bandra, Mumbai",
    rating: 5,
    comment: "The cleaning team did an amazing job. My 3BHK looks brand new! Great attention to detail and very thorough.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    service: "Deep Cleaning"
  },
  {
    name: "Neha Gupta",
    location: "Powai, Mumbai",
    rating: 5,
    comment: "Quick response and quality work. The plumber fixed a major leak that other companies said would be expensive. Fair pricing!",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
    service: "Plumbing"
  }
]

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-secondary/30 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="reveal-up text-3xl font-bold tracking-tight text-foreground sm:text-4xl" style={{ ["--delay" as string]: "80ms" }}>
            What Our Customers Say
          </h2>
          <p className="reveal-up mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground" style={{ ["--delay" as string]: "150ms" }}>
            Join thousands of happy customers who trust ServiceSlot for their home service needs.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="interactive-card reveal-up relative border-border/50 bg-card" style={{ ["--delay" as string]: `${220 + index * 100}ms` }}>
              <CardContent className="p-6">
                <Quote className="absolute right-6 top-6 h-8 w-8 text-primary/10" />
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                
                <p className="mt-4 text-muted-foreground">{testimonial.comment}</p>
                
                <div className="mt-6 flex items-center gap-3">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                </div>
                
                <div className="mt-4 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {testimonial.service}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
