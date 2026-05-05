"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth, UserRole } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { LocationSearchSelect } from "@/components/ui/location-search-select"
import { Wrench, Eye, EyeOff, AlertCircle, Loader2, User, Briefcase, CheckCircle, XCircle } from "lucide-react"
import { locations, Service } from "@/lib/services-data"
import { uploadLocalFile } from "@/lib/client-upload"

const passwordRules = [
  { key: "length", label: "At least 8 characters", test: (password: string) => password.length >= 8 },
  { key: "lower", label: "One lowercase letter", test: (password: string) => /[a-z]/.test(password) },
  { key: "upper", label: "One uppercase letter", test: (password: string) => /[A-Z]/.test(password) },
  { key: "number", label: "One number", test: (password: string) => /\d/.test(password) },
  {
    key: "special",
    label: "One special character",
    test: (password: string) => /[^A-Za-z0-9]/.test(password),
  },
]

function SignupPageContent() {
  const searchParams = useSearchParams()
  const roleParam = searchParams.get("role")
  const defaultRole: UserRole = roleParam === "provider" ? "provider" : "customer"
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: defaultRole,
    location: "",
    serviceCategory: "",
    avatar: "",
    providerGovIdType: "aadhaar",
    providerGovIdNumber: "",
    providerGovIdDocumentUrl: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [otp, setOtp] = useState("")
  const [showOtpStep, setShowOtpStep] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState("")
  const [devOtp, setDevOtp] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [isUploadingGovId, setIsUploadingGovId] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const { signup, verifySignupOtp } = useAuth()
  const router = useRouter()
  const normalizedPhone = formData.phone.replace(/\D/g, "").slice(0, 10)
  const isPhoneValid = /^\d{10}$/.test(normalizedPhone)
  const passwordChecklist = passwordRules.map((rule) => ({
    key: rule.key,
    label: rule.label,
    pass: rule.test(formData.password),
  }))
  const isPasswordValid = passwordChecklist.every((rule) => rule.pass)
  useEffect(() => {
    if (roleParam === "provider") {
      setFormData((prev) => ({ ...prev, role: "provider" }))
    }
  }, [roleParam])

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
        // Keep signup usable even if services fetch fails.
      }
    }

    void loadServices()
  }, [])

  const handleAvatarUpload = async (file: File) => {
    setError("")
    setIsUploadingAvatar(true)

    try {
      const fileUrl = await uploadLocalFile(file, "avatar")
      setFormData((prev) => ({ ...prev, avatar: fileUrl }))
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload profile photo")
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const handleGovIdUpload = async (file: File) => {
    setError("")
    setIsUploadingGovId(true)

    try {
      const fileUrl = await uploadLocalFile(file, "govid")
      setFormData((prev) => ({ ...prev, providerGovIdDocumentUrl: fileUrl }))
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload gov ID document")
    } finally {
      setIsUploadingGovId(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!isPhoneValid) {
      setError("Phone number must be exactly 10 digits")
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (!isPasswordValid) {
      setError("Please satisfy all password requirements")
      return
    }

    if (!formData.avatar.trim()) {
      setError("Profile photo is required")
      return
    }

    if (formData.role === "provider") {
      if (!/^\d{12}$/.test(formData.providerGovIdNumber.trim())) {
        setError("Aadhaar number must be exactly 12 digits")
        return
      }

      if (!formData.providerGovIdDocumentUrl.trim()) {
        setError("Aadhaar card photo is required for providers")
        return
      }
    }

    if (isUploadingAvatar || isUploadingGovId) {
      setError("Please wait for file upload to complete")
      return
    }

    setIsSubmitting(true)

    const result = await signup({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: formData.role as UserRole,
      location: formData.location,
      serviceCategory: formData.serviceCategory,
      avatar: formData.avatar.trim() || undefined,
      providerGovIdType:
        formData.role === "provider" ? "aadhaar" : undefined,
      providerGovIdNumber: formData.role === "provider" ? formData.providerGovIdNumber : undefined,
      providerGovIdDocumentUrl:
        formData.role === "provider" ? formData.providerGovIdDocumentUrl : undefined,
    })

    if (result.success && result.requiresVerification) {
      setVerificationEmail(result.email || formData.email)
      setDevOtp(result.devOtp || "")
      setShowOtpStep(true)
      setOtp("")
      setError("")
    } else {
      setError(result.error || "Signup failed")
    }
    setIsSubmitting(false)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!verificationEmail) {
      setError("Verification email is missing")
      return
    }

    if (otp.trim().length !== 6) {
      setError("Enter a valid 6-digit OTP")
      return
    }

    setIsSubmitting(true)
    const result = await verifySignupOtp(verificationEmail, otp.trim())

    if (result.success) {
      router.push("/")
    } else {
      setError(result.error || "OTP verification failed")
    }

    setIsSubmitting(false)
  }

  const roleOptions = [
    { value: "customer", label: "Customer", icon: User, description: "Book services for your home" },
    { value: "provider", label: "Service Provider", icon: Briefcase, description: "Offer your services" },
  ]

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Wrench className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">ServiceSlot</span>
          </Link>
        </div>

        <Card className="border-border/50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create an account</CardTitle>
            <CardDescription>Join ServiceSlot and get started today</CardDescription>
          </CardHeader>
          <CardContent>
            {!showOtpStep ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {roleOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          role: option.value as UserRole,
                        }))
                      }
                      className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-all ${
                        formData.role === option.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <option.icon className="h-5 w-5" />
                      <span className="text-xs font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-foreground">
                    Full Name
                  </label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium text-foreground">
                    Phone Number
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10 digit mobile number"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      })
                    }
                    required
                  />
                  <p className="text-xs text-muted-foreground">Only 10 digits allowed</p>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="location" className="text-sm font-medium text-foreground">
                  Location
                </label>
                <LocationSearchSelect
                  id="location"
                  value={formData.location}
                  options={locations}
                  placeholder="Search and select location"
                  onChange={(value) => setFormData({ ...formData, location: value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="avatarFile" className="text-sm font-medium text-foreground">
                  Profile Photo *
                </label>
                <Input
                  id="avatarFile"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      void handleAvatarUpload(file)
                    }
                  }}
                  required={!formData.avatar}
                />
                {isUploadingAvatar && <p className="text-xs text-muted-foreground">Uploading profile photo...</p>}
                {formData.avatar && (
                  <p className="text-xs text-accent">Uploaded: {formData.avatar.split("/").pop()}</p>
                )}
              </div>

              {formData.role === "provider" && (
                <div className="space-y-3">

                  <div className="space-y-2">
                    <label htmlFor="providerGovIdNumber" className="text-sm font-medium text-foreground">
                      Aadhaar Number *
                    </label>
                    <Input
                      id="providerGovIdNumber"
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="Enter 12 digit Aadhaar number"
                      value={formData.providerGovIdNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          providerGovIdNumber: e.target.value.replace(/\D/g, "").slice(0, 12),
                        })
                      }
                      required
                    />
                    <p className="text-xs text-muted-foreground">Aadhaar must be exactly 12 digits</p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="providerGovIdDocument" className="text-sm font-medium text-foreground">
                      Aadhaar Card Photo *
                    </label>
                    <Input
                      id="providerGovIdDocument"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          void handleGovIdUpload(file)
                        }
                      }}
                      required={!formData.providerGovIdDocumentUrl}
                    />
                    {isUploadingGovId && (
                      <p className="text-xs text-muted-foreground">Uploading document...</p>
                    )}
                    {formData.providerGovIdDocumentUrl && (
                      <p className="text-xs text-accent">
                        Uploaded: {formData.providerGovIdDocumentUrl.split("/").pop()}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {formData.role === "provider" && (
                <div className="space-y-4">

                  <div className="space-y-2">
                    <label htmlFor="service" className="text-sm font-medium text-foreground">
                      Service Category
                    </label>
                    <select
                      id="service"
                      value={formData.serviceCategory}
                      onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                      required
                    >
                      <option value="">Select your service</option>
                      {services.map((service) => (
                        <option key={service.id} value={service.category}>{service.name}</option>
                      ))}
                    </select>
                  </div>

                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-foreground">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                    Confirm Password
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="rounded-lg border border-border/60 p-3">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Password requirements
                </p>
                <div className="space-y-1 text-sm">
                  {passwordChecklist.map((rule) => (
                    <p key={rule.key} className="flex items-center gap-2">
                      {rule.pass ? (
                        <CheckCircle className="h-4 w-4 text-accent" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className={rule.pass ? "text-foreground" : "text-muted-foreground"}>
                        {rule.label}
                      </span>
                    </p>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                  </div>
                )}

                <div className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                  OTP sent to <span className="font-medium text-foreground">{verificationEmail}</span>
                </div>

                {devOtp && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-foreground">
                    Development OTP: <span className="font-semibold">{devOtp}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label htmlFor="otp" className="text-sm font-medium text-foreground">Verification OTP</label>
                  <Input
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify OTP"
                  )}
                </Button>
              </form>
            )}

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <SignupPageContent />
    </Suspense>
  )
}
