"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Mail, MapPin, Phone, Shield, Star, Trash2 } from "lucide-react"

type ProviderDetails = {
  id: string
  name: string
  email: string
  phone: string
  location: string
  serviceCategory: string
  rating: number
  reviews: number
  experience: string
  about: string
  availability: string[]
  availabilityByDay?: Record<string, string[]>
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
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=face"

export default function AdminProviderDetailsPage() {
  const params = useParams<{ providerId: string }>()
  const router = useRouter()
  const [provider, setProvider] = useState<ProviderDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [message, setMessage] = useState("")

  const isGovIdImage = useMemo(() => {
    const url = provider?.govIdDocumentUrl?.toLowerCase() || ""
    return url.endsWith(".png") || url.endsWith(".jpg") || url.endsWith(".jpeg") || url.endsWith(".webp")
  }, [provider?.govIdDocumentUrl])

  useEffect(() => {
    const loadProvider = async () => {
      if (!params.providerId) {
        return
      }

      setIsLoading(true)
      setMessage("")

      try {
        const response = await fetch(`/api/providers/${params.providerId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { message?: string; provider?: ProviderDetails }
        if (!response.ok || !payload.provider) {
          setMessage(payload.message || "Unable to load provider")
          return
        }

        setProvider(payload.provider)
      } catch {
        setMessage("Unable to load provider")
      } finally {
        setIsLoading(false)
      }
    }

    void loadProvider()
  }, [params.providerId])

  const toggleVerification = async () => {
    if (!provider) {
      return
    }

    setIsBusy(true)
    setMessage("")

    try {
      const response = await fetch(`/api/providers/${provider.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !provider.verified }),
      })

      const payload = (await response.json()) as {
        message?: string
        provider?: { verified?: boolean; status?: "active" | "inactive" }
      }

      if (!response.ok) {
        setMessage(payload.message || "Unable to update verification")
        return
      }

      setProvider((prev) =>
        prev
          ? {
              ...prev,
              verified: payload.provider?.verified ?? !prev.verified,
              status: payload.provider?.status ?? prev.status,
            }
          : prev
      )
      setMessage("Provider verification updated")
    } catch {
      setMessage("Unable to update verification")
    } finally {
      setIsBusy(false)
    }
  }

  const deleteProvider = async () => {
    if (!provider) {
      return
    }

    const confirmed = window.confirm(`Delete provider ${provider.name}?`)
    if (!confirmed) {
      return
    }

    setIsBusy(true)
    setMessage("")

    try {
      const response = await fetch(`/api/providers/${provider.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      })

      const payload = (await response.json()) as { message?: string }
      if (!response.ok) {
        setMessage(payload.message || "Unable to delete provider")
        return
      }

      router.push("/admin/providers")
    } catch {
      setMessage("Unable to delete provider")
    } finally {
      setIsBusy(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading provider details...
        </div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="p-4 lg:p-8">
        <Card className="border-border/50">
          <CardContent className="py-8 text-center text-sm text-destructive">
            {message || "Provider not found"}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Provider Details</h1>
          <p className="mt-1 text-muted-foreground">Review provider profile and verification documents</p>
        </div>
        <Link href="/admin/providers">
          <Button variant="outline">Back</Button>
        </Link>
      </div>

      {message && <p className="mb-4 text-sm text-muted-foreground">{message}</p>}

      <Card className="border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="lg:w-1/3">
              <Image
                src={provider.avatar || defaultAvatar}
                alt={provider.name}
                width={160}
                height={160}
                className="h-40 w-40 rounded-full object-cover"
              />
              <h2 className="mt-4 text-xl font-semibold text-foreground">{provider.name}</h2>
              <p className="capitalize text-muted-foreground">{provider.serviceCategory || "-"}</p>
              <p className="mt-2 text-sm text-muted-foreground">Experience: {provider.experience || "-"}</p>
              <p className="text-sm text-muted-foreground">Rate: Rs.{provider.pricePerHour}/hr</p>
              <p className="text-sm text-muted-foreground">Status: {provider.status}</p>
              <p className="text-sm text-muted-foreground">Verification: {provider.verified ? "Verified" : "Not verified"}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-foreground">
                <Star className="h-4 w-4 fill-accent text-accent" />
                {provider.rating.toFixed(1)} ({provider.reviews} reviews)
              </p>
            </div>

            <div className="space-y-3 lg:w-2/3">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                {provider.email}
              </p>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                {provider.phone}
              </p>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {provider.location || "-"}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">About:</span> {provider.about || "-"}
              </p>

              <div className="rounded-lg border border-border/50 p-4">
                <p className="mb-1 text-sm font-medium text-foreground">Aadhaar / Gov ID Details</p>
                <p className="text-sm text-muted-foreground">Type: {provider.govIdType || "-"}</p>
                <p className="text-sm text-muted-foreground">Number: {provider.govIdNumber || "-"}</p>
                <p className="text-sm text-muted-foreground">Status: {provider.govIdStatus}</p>

                {provider.govIdDocumentUrl ? (
                  <div className="mt-3">
                    {isGovIdImage ? (
                      <Image
                        src={provider.govIdDocumentUrl}
                        alt="Gov ID document"
                        width={640}
                        height={360}
                        className="max-h-80 w-full rounded-md border border-border object-contain"
                      />
                    ) : (
                      <a
                        href={provider.govIdDocumentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Open uploaded document
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">No document uploaded</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  disabled={isBusy}
                  onClick={() => void toggleVerification()}
                >
                  <Shield className="mr-2 h-4 w-4" />
                  {provider.verified ? "Unverify Provider" : "Verify Provider"}
                </Button>
                <Button
                  variant="outline"
                  className="text-destructive hover:bg-destructive/10"
                  disabled={isBusy}
                  onClick={() => void deleteProvider()}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Provider
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
