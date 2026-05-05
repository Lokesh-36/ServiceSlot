"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react"

type ServiceItem = {
  id: string
  name: string
  description: string
  icon: string
  category: string
  basePrice: number
  image: string
  isActive: boolean
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [busyServiceId, setBusyServiceId] = useState<string | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const loadServices = async () => {
      setIsLoading(true)
      setMessage("")

      try {
        const response = await fetch("/api/services?includeInactive=true", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })
        const payload = (await response.json()) as { message?: string; services?: ServiceItem[] }

        if (!response.ok) {
          setMessage(payload.message || "Unable to load services")
          setServices([])
          return
        }

        setServices(payload.services || [])
      } catch {
        setMessage("Unable to load services")
      } finally {
        setIsLoading(false)
      }
    }

    void loadServices()
  }, [])

  const filteredServices = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) {
      return services
    }

    return services.filter((service) => {
      return (
        service.name.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query)
      )
    })
  }, [searchQuery, services])

  const deleteService = async (serviceId: string) => {
    setBusyServiceId(serviceId)
    setMessage("")

    try {
      const response = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      })

      const result = (await response.json()) as { message?: string; service?: ServiceItem }
      if (!response.ok || !result.service) {
        setMessage(result.message || "Unable to delete service")
        return
      }

      setServices((prev) => prev.filter((item) => item.id !== serviceId))
      setMessage("Service deleted")
    } catch {
      setMessage("Unable to delete service")
    } finally {
      setBusyServiceId(null)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Services</h1>
        <p className="mt-1 text-muted-foreground">Create, update and manage platform services</p>
      </div>

      <div className="grid gap-6">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search services..."
                  className="pl-10"
                />
              </div>
              <Link href="/admin/services/new">
                <Button type="button" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                New
                </Button>
              </Link>
            </div>

            {message && <p className="mb-3 text-sm text-muted-foreground">{message}</p>}

            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading services...
                </span>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">No services found</div>
            ) : (
              <div className="space-y-3">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="rounded-lg border border-border p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-foreground">{service.name}</p>
                        <p className="text-sm text-muted-foreground">{service.category}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
                        <p className="mt-1 text-sm font-medium text-primary">Rs.{service.basePrice}</p>
                        <span
                          className={`mt-2 inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                            service.isActive
                              ? "bg-accent/20 text-accent"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {service.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Link href={`/admin/services/${service.id}/edit`}>
                          <Button
                            variant="outline"
                            size="sm"
                          >
                            <Pencil className="mr-1 h-4 w-4" />
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10"
                          disabled={busyServiceId === service.id}
                          onClick={() => void deleteService(service.id)}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
