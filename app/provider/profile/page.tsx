"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { locations, Service } from "@/lib/services-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LocationSearchSelect } from "@/components/ui/location-search-select"
import { User, Mail, Phone, MapPin, Briefcase, IndianRupee, Save, CheckCircle, Star, Loader2 } from "lucide-react"
import { uploadLocalFile } from "@/lib/client-upload"

type ProviderProfile = {
  id: string
  name: string
  email: string
  phone: string
  location: string
  serviceCategory: string
  pricePerHour: number
  experience: string
  about: string
  avatar: string
  rating: number
  reviews: number
  verified: boolean
  govIdType: string
  govIdNumber: string
  govIdDocumentUrl: string
  govIdStatus: "pending" | "verified" | "rejected"
}

type FormData = {
  name: string
  email: string
  phone: string
  location: string
  serviceCategory: string
  pricePerHour: string
  experience: string
  about: string
  avatar: string
  govIdType: string
  govIdNumber: string
  govIdDocumentUrl: string
}

const emptyForm: FormData = {
  name: "",
  email: "",
  phone: "",
  location: "",
  serviceCategory: "",
  pricePerHour: "0",
  experience: "0 years",
  about: "",
  avatar: "",
  govIdType: "",
  govIdNumber: "",
  govIdDocumentUrl: "",
}

const defaultAvatar =
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face"

export default function ProviderProfilePage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [message, setMessage] = useState("")
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [formData, setFormData] = useState<FormData>(emptyForm)
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      setMessage("")

      try {
        const response = await fetch("/api/providers/me/profile", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { message?: string; profile?: ProviderProfile }
        if (!response.ok || !payload.profile) {
          setMessage(payload.message || "Unable to load profile")
          return
        }

        setProfile(payload.profile)
        setFormData({
          name: payload.profile.name,
          email: payload.profile.email,
          phone: payload.profile.phone,
          location: payload.profile.location,
          serviceCategory: payload.profile.serviceCategory,
          pricePerHour: String(payload.profile.pricePerHour),
          experience: payload.profile.experience,
          about: payload.profile.about,
          avatar: payload.profile.avatar,
          govIdType: payload.profile.govIdType,
          govIdNumber: payload.profile.govIdNumber,
          govIdDocumentUrl: payload.profile.govIdDocumentUrl,
        })
      } catch {
        setMessage("Unable to load profile")
      } finally {
        setIsLoading(false)
      }
    }

    void loadProfile()
  }, [])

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
        // Keep profile page usable if service fetch fails.
      }
    }

    void loadServices()
  }, [])

  const handleAvatarUpload = async (file: File) => {
    setMessage("")
    setIsUploadingAvatar(true)
    try {
      const fileUrl = await uploadLocalFile(file, "avatar")
      setFormData((prev) => ({ ...prev, avatar: fileUrl }))
      setMessage("Profile photo uploaded")
    } catch (uploadError) {
      setMessage(uploadError instanceof Error ? uploadError.message : "Unable to upload profile photo")
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const handleSave = async () => {
    if (isUploadingAvatar) {
      setMessage("Please wait for profile photo upload to finish")
      return
    }

    setIsSubmitting(true)
    setMessage("")

    try {
      const response = await fetch("/api/providers/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
          serviceCategory: formData.serviceCategory,
          pricePerHour: Number(formData.pricePerHour),
          experience: formData.experience,
          about: formData.about,
          avatar: formData.avatar,
        }),
      })

      const payload = (await response.json()) as { message?: string; profile?: ProviderProfile }
      if (!response.ok || !payload.profile) {
        setMessage(payload.message || "Unable to save profile")
        return
      }

      setProfile(payload.profile)
      setFormData({
        name: payload.profile.name,
        email: payload.profile.email,
        phone: payload.profile.phone,
        location: payload.profile.location,
        serviceCategory: payload.profile.serviceCategory,
        pricePerHour: String(payload.profile.pricePerHour),
        experience: payload.profile.experience,
        about: payload.profile.about,
        avatar: payload.profile.avatar,
        govIdType: payload.profile.govIdType,
        govIdNumber: payload.profile.govIdNumber,
        govIdDocumentUrl: payload.profile.govIdDocumentUrl,
      })
      setIsEditing(false)
      setMessage("Profile updated successfully")
    } catch {
      setMessage("Unable to save profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="inline-flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading profile...
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="p-4 lg:p-8">
        <Card className="border-border/50">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">{message || "Profile not found"}</CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Provider Profile</h1>
        <p className="mt-1 text-muted-foreground">Manage your professional profile</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/50 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Professional Information</CardTitle>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {message && (
              <div className="flex items-center gap-2 rounded-lg bg-accent/10 p-3 text-sm text-accent">
                <CheckCircle className="h-4 w-4" />
                {message}
              </div>
            )}

            <div className="flex items-center gap-4">
              <Image
                src={formData.avatar || profile.avatar || defaultAvatar}
                alt={profile.name}
                width={80}
                height={80}
                className="h-20 w-20 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-semibold text-foreground">{profile.name}</h2>
                <p className="capitalize text-muted-foreground">{profile.serviceCategory} Expert</p>
                <div className="mt-1 flex items-center gap-1">
                  <Star className="h-4 w-4 fill-accent text-accent" />
                  <span className="text-sm font-medium text-foreground">{profile.rating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">({profile.reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <User className="h-4 w-4 text-muted-foreground" />
                  Full Name
                </label>
                {isEditing ? (
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground">{formData.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone Number
                </label>
                {isEditing ? (
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground">{formData.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  Email Address
                </label>
                <p className="rounded-lg bg-muted p-3 text-foreground">{formData.email}</p>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Service Area
                </label>
                {isEditing ? (
                  <LocationSearchSelect
                    value={formData.location}
                    options={locations}
                    placeholder="Search and select service area"
                    onChange={(value) => setFormData({ ...formData, location: value })}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground">{formData.location}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  Profile Photo
                </label>
                {isEditing ? (
                  <>
                    <Input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          void handleAvatarUpload(file)
                        }
                      }}
                    />
                    {isUploadingAvatar && (
                      <p className="text-xs text-muted-foreground">Uploading profile photo...</p>
                    )}
                  </>
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground break-all">{formData.avatar || "-"}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  Service Category
                </label>
                {isEditing ? (
                  <select
                    value={formData.serviceCategory}
                    onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.category}>{service.name}</option>
                    ))}
                  </select>
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground capitalize">{formData.serviceCategory}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                  Rate per Hour
                </label>
                {isEditing ? (
                  <Input
                    type="number"
                    value={formData.pricePerHour}
                    onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground">Rs.{formData.pricePerHour}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Gov ID Type</label>
                <p className="rounded-lg bg-muted p-3 text-foreground">{formData.govIdType || "-"}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Gov ID Number</label>
                <p className="rounded-lg bg-muted p-3 text-foreground">{formData.govIdNumber || "-"}</p>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Gov ID Document</label>
                <p className="rounded-lg bg-muted p-3 text-foreground break-all">
                  {formData.govIdDocumentUrl || "-"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">About</label>
              {isEditing ? (
                <textarea
                  value={formData.about}
                  onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                  className="flex min-h-25 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              ) : (
                <p className="rounded-lg bg-muted p-3 text-foreground">{formData.about}</p>
              )}
            </div>

            {isEditing && (
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={() => void handleSave()} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Jobs Completed</span>
                <span className="font-semibold text-foreground">{profile.reviews}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Response Rate</span>
                <span className="font-semibold text-foreground">95%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Member Since</span>
                <span className="font-semibold text-foreground">2026</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
