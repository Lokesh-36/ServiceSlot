"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { locations } from "@/lib/services-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LocationSearchSelect } from "@/components/ui/location-search-select"
import { User, Mail, Phone, MapPin, Save, CheckCircle, Loader2 } from "lucide-react"
import { uploadLocalFile } from "@/lib/client-upload"

type CustomerProfile = {
  id: string
  name: string
  email: string
  phone: string
  location: string
  avatar: string
}

const emptyProfile: CustomerProfile = {
  id: "",
  name: "",
  email: "",
  phone: "",
  location: "",
  avatar: "",
}

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [message, setMessage] = useState("")
  const [profile, setProfile] = useState<CustomerProfile>(emptyProfile)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    avatar: "",
  })

  const defaultAvatar =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face"

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      setMessage("")

      try {
        const response = await fetch("/api/customers/me/profile", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { message?: string; profile?: CustomerProfile }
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
          avatar: payload.profile.avatar,
        })
      } catch {
        setMessage("Unable to load profile")
      } finally {
        setIsLoading(false)
      }
    }

    void loadProfile()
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

    setMessage("")
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/customers/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
          avatar: formData.avatar,
        }),
      })

      const payload = (await response.json()) as { message?: string; profile?: CustomerProfile }
      if (!response.ok || !payload.profile) {
        setMessage(payload.message || "Unable to update profile")
        return
      }

      setProfile(payload.profile)
      setFormData({
        name: payload.profile.name,
        email: payload.profile.email,
        phone: payload.profile.phone,
        location: payload.profile.location,
        avatar: payload.profile.avatar,
      })
      setIsEditing(false)
      setMessage("Profile updated successfully!")
    } catch {
      setMessage("Unable to update profile")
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

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">My Profile</h1>
        <p className="mt-1 text-muted-foreground">Manage your account information</p>
      </div>

      <div className="max-w-2xl">
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Personal Information</CardTitle>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Image
                src={formData.avatar || profile.avatar || defaultAvatar}
                alt={formData.name || profile.name || "Customer"}
                width={80}
                height={80}
                className="h-20 w-20 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-semibold text-foreground">{formData.name || profile.name}</h2>
                <p className="text-muted-foreground capitalize">Customer Account</p>
              </div>
            </div>

            {message && (
              <div className="flex items-center gap-2 rounded-lg bg-accent/10 p-3 text-sm text-accent">
                <CheckCircle className="h-4 w-4" />
                {message}
              </div>
            )}

            <div className="space-y-4">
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
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  Email Address
                </label>
                <p className="rounded-lg bg-muted p-3 text-foreground">{formData.email}</p>
                <p className="text-xs text-muted-foreground">Email cannot be changed</p>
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
                  <p className="rounded-lg bg-muted p-3 text-foreground">{formData.phone || "Not provided"}</p>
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
                  <p className="rounded-lg bg-muted p-3 text-foreground break-all">
                    {formData.avatar || "Not provided"}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Location
                </label>
                {isEditing ? (
                  <LocationSearchSelect
                    value={formData.location}
                    options={locations}
                    placeholder="Search and select location"
                    onChange={(value) => setFormData({ ...formData, location: value })}
                  />
                ) : (
                  <p className="rounded-lg bg-muted p-3 text-foreground">{formData.location || "Not provided"}</p>
                )}
              </div>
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
      </div>
    </div>
  )
}
