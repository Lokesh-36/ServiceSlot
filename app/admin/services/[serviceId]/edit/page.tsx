"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { uploadLocalFile } from "@/lib/client-upload"

type ServiceItem = {
  id: string
  name: string
  description: string
  icon: string
  category: string
  basePrice: number
  image: string
}

export default function EditServicePage() {
  const params = useParams<{ serviceId: string }>()
  const router = useRouter()
  const serviceId = params.serviceId || ""
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [message, setMessage] = useState("")
  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "Wrench",
    category: "",
    basePrice: "",
    image: "",
  })

  useEffect(() => {
    const loadService = async () => {
      if (!serviceId) return

      setIsLoading(true)
      setMessage("")

      try {
        const response = await fetch(`/api/services/${serviceId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const result = (await response.json()) as { message?: string; service?: ServiceItem }
        if (!response.ok || !result.service) {
          setMessage(result.message || "Unable to load service")
          return
        }

        setForm({
          name: result.service.name,
          description: result.service.description,
          icon: result.service.icon,
          category: result.service.category,
          basePrice: String(result.service.basePrice),
          image: result.service.image,
        })
      } catch {
        setMessage("Unable to load service")
      } finally {
        setIsLoading(false)
      }
    }

    void loadService()
  }, [serviceId])

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!serviceId) return
    if (isUploadingImage) {
      setMessage("Please wait for image upload to finish")
      return
    }

    setIsSubmitting(true)
    setMessage("")

    const basePrice = Number(form.basePrice)
    if (!form.name || !form.description || !form.icon || !form.category || Number.isNaN(basePrice) || !form.image) {
      setMessage("Please fill all required fields")
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch(`/api/services/${serviceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          icon: form.icon,
          category: form.category,
          basePrice,
          image: form.image,
        }),
      })

      const result = (await response.json()) as { message?: string; service?: { id: string } }
      if (!response.ok || !result.service) {
        setMessage(result.message || "Unable to update service")
        return
      }

      router.push("/admin/services")
    } catch {
      setMessage("Unable to update service")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUpload = async (file: File) => {
    setMessage("")
    setIsUploadingImage(true)
    try {
      const fileUrl = await uploadLocalFile(file, "service")
      setForm((prev) => ({ ...prev, image: fileUrl }))
      setMessage("Service image uploaded")
    } catch (uploadError) {
      setMessage(uploadError instanceof Error ? uploadError.message : "Unable to upload service image")
    } finally {
      setIsUploadingImage(false)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Edit Service</h1>
        <Link href="/admin/services">
          <Button variant="outline">Back</Button>
        </Link>
      </div>

      <Card className="max-w-2xl border-border/50">
        <CardContent className="p-4">
          {isLoading ? (
            <div className="py-10 text-center text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading service...
              </span>
            </div>
          ) : (
            <>
              {message && <p className="mb-3 text-sm text-muted-foreground">{message}</p>}

              <form onSubmit={submitForm} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="service-name">Name</Label>
                  <Input
                    id="service-name"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-description">Description</Label>
                  <Textarea
                    id="service-description"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="service-icon">Icon</Label>
                    <Input
                      id="service-icon"
                      value={form.icon}
                      onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service-category">Category</Label>
                    <Input
                      id="service-category"
                      value={form.category}
                      onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-price">Base Price</Label>
                  <Input
                    id="service-price"
                    type="number"
                    min={0}
                    value={form.basePrice}
                    onChange={(e) => setForm((prev) => ({ ...prev, basePrice: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-image-file">Service Image</Label>
                  <Input
                    id="service-image-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        void handleImageUpload(file)
                      }
                    }}
                    required={!form.image}
                  />
                  {isUploadingImage && <p className="text-xs text-muted-foreground">Uploading service image...</p>}
                  {form.image && <p className="text-xs text-accent">Uploaded: {form.image.split("/").pop()}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Updating..." : "Update Service"}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
