"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import {
  Search,
  Briefcase,
  Star,
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  Shield,
  Loader2,
  Trash2,
} from "lucide-react"

type Provider = {
  id: string
  name: string
  email: string
  phone: string
  location: string
  serviceCategory: string
  rating: number
  reviews: number
  experience: string
  availability: string[]
  pricePerHour: number
  avatar: string
  verified: boolean
  status: "active" | "inactive"
  govIdType: string
  govIdNumber: string
  govIdDocumentUrl: string
  govIdStatus: "pending" | "verified" | "rejected"
}

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"

export default function AdminProvidersPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [providers, setProviders] = useState<Provider[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState("")

  useEffect(() => {
    const loadProviders = async () => {
      setIsLoading(true)
      setActionMessage("")

      try {
        const response = await fetch("/api/providers?scope=admin", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { message?: string; providers?: Provider[] }
        if (!response.ok) {
          setActionMessage(payload.message || "Unable to load providers")
          setProviders([])
          return
        }

        setProviders(payload.providers || [])
      } catch {
        setActionMessage("Unable to load providers")
      } finally {
        setIsLoading(false)
      }
    }

    void loadProviders()
  }, [])

  const filteredProviders = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) {
      return providers
    }

    return providers.filter((provider) => {
      return (
        provider.name.toLowerCase().includes(query) ||
        provider.serviceCategory.toLowerCase().includes(query) ||
        provider.location.toLowerCase().includes(query)
      )
    })
  }, [providers, searchQuery])

  const toggleVerification = async (provider: Provider) => {
    setBusyId(provider.id)
    setActionMessage("")

    try {
      const response = await fetch(`/api/providers/${provider.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !provider.verified }),
      })

      const payload = (await response.json()) as {
        message?: string
        provider?: { verified?: boolean }
      }

      if (!response.ok) {
        setActionMessage(payload.message || "Unable to update verification")
        return
      }

      setProviders((prev) =>
        prev.map((item) =>
          item.id === provider.id
            ? { ...item, verified: payload.provider?.verified ?? !provider.verified }
            : item
        )
      )
      setActionMessage("Provider verification updated")
    } catch {
      setActionMessage("Unable to update verification")
    } finally {
      setBusyId(null)
    }
  }

  const deleteProvider = async (provider: Provider) => {
    const confirmed = window.confirm(`Delete provider ${provider.name}?`)
    if (!confirmed) {
      return
    }

    setBusyId(provider.id)
    setActionMessage("")

    try {
      const response = await fetch(`/api/providers/${provider.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      })

      const payload = (await response.json()) as { message?: string }

      if (!response.ok) {
        setActionMessage(payload.message || "Unable to delete provider")
        return
      }

      setProviders((prev) => prev.filter((item) => item.id !== provider.id))
      setActionMessage("Provider deleted")
    } catch {
      setActionMessage("Unable to delete provider")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Service Providers</h1>
          <p className="mt-1 text-muted-foreground">Manage registered service providers</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
          <Briefcase className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold text-foreground">{providers.length}</span>
          <span className="text-sm text-muted-foreground">Total</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search providers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {actionMessage && <p className="mt-3 text-sm text-muted-foreground">{actionMessage}</p>}
      </div>

      {isLoading ? (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center text-muted-foreground">
            <div className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading providers...
            </div>
          </CardContent>
        </Card>
      ) : filteredProviders.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center text-muted-foreground">No providers found</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProviders.map((provider) => (
            <Card
              key={provider.id}
              className="cursor-pointer border-border/50 transition-colors hover:border-primary/40"
              onClick={() => router.push(`/admin/providers/${provider.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Image
                    src={provider.avatar || defaultAvatar}
                    alt={provider.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{provider.name}</h3>
                      {provider.verified && <CheckCircle className="h-4 w-4 text-accent" />}
                    </div>
                    <p className="text-sm capitalize text-muted-foreground">{provider.serviceCategory}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      <span className="text-sm font-medium text-foreground">{provider.rating.toFixed(1)}</span>
                      <span className="text-sm text-muted-foreground">({provider.reviews} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {provider.email}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {provider.phone}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {provider.location || "-"}
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-border/50 p-3 text-xs">
                  <p className="font-medium text-foreground">Gov ID Details</p>
                  <p className="mt-1 text-muted-foreground">Type: {provider.govIdType || "-"}</p>
                  <p className="text-muted-foreground">Number: {provider.govIdNumber || "-"}</p>
                  {provider.govIdDocumentUrl ? (
                    <a
                      href={provider.govIdDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block font-medium text-primary hover:underline"
                    >
                      View uploaded document
                    </a>
                  ) : (
                    <p className="text-muted-foreground">Document not uploaded</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                      provider.verified
                        ? "bg-accent/20 text-accent"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {provider.verified ? "Active" : "Inactive"}
                  </span>
                  <span className="font-semibold text-primary">Rs.{provider.pricePerHour}/hr</span>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={busyId === provider.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      void toggleVerification(provider)
                    }}
                  >
                    <Shield className={`mr-1 h-4 w-4 ${provider.verified ? "text-accent" : ""}`} />
                    {provider.verified ? "Verified" : "Verify"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-destructive hover:bg-destructive/10"
                    disabled={busyId === provider.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      void deleteProvider(provider)
                    }}
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
