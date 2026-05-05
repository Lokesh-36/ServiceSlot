"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Settings, CreditCard, Save, CheckCircle, Loader2
} from "lucide-react"

type AdminSettings = {
  platformName: string
  supportEmail: string
  supportPhone: string
  commissionRate: string
  minBookingAmount: string
  emailNotifications: boolean
  smsNotifications: boolean
  bookingNotifications: boolean
  providerVerificationNotifications: boolean
  autoApproveProviders: boolean
  maintenanceMode: boolean
}

const defaultSettings: AdminSettings = {
  platformName: "ServiceSlot",
  supportEmail: "support@serviceslot.com",
  supportPhone: "+91 98765 43210",
  commissionRate: "15",
  minBookingAmount: "200",
  emailNotifications: true,
  smsNotifications: true,
  bookingNotifications: true,
  providerVerificationNotifications: true,
  autoApproveProviders: false,
  maintenanceMode: false,
}

export default function AdminSettingsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [error, setError] = useState("")
  const [settings, setSettings] = useState<AdminSettings>(defaultSettings)

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true)
      setError("")

      try {
        const response = await fetch("/api/admin/settings", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as {
          message?: string
          settings?: {
            platformName: string
            supportEmail: string
            supportPhone: string
            commissionRate: number
            minBookingAmount: number
            emailNotifications: boolean
            smsNotifications: boolean
            bookingNotifications: boolean
            providerVerificationNotifications: boolean
            autoApproveProviders: boolean
            maintenanceMode: boolean
          }
        }

        if (!response.ok || !payload.settings) {
          setError(payload.message || "Unable to load settings")
          return
        }

        setSettings({
          platformName: payload.settings.platformName,
          supportEmail: payload.settings.supportEmail,
          supportPhone: payload.settings.supportPhone,
          commissionRate: String(payload.settings.commissionRate),
          minBookingAmount: String(payload.settings.minBookingAmount),
          emailNotifications: payload.settings.emailNotifications,
          smsNotifications: payload.settings.smsNotifications,
          bookingNotifications: payload.settings.bookingNotifications,
          providerVerificationNotifications: payload.settings.providerVerificationNotifications,
          autoApproveProviders: payload.settings.autoApproveProviders,
          maintenanceMode: payload.settings.maintenanceMode,
        })
      } catch {
        setError("Unable to load settings")
      } finally {
        setIsLoading(false)
      }
    }

    void loadSettings()
  }, [])

  const handleSave = async () => {
    setError("")
    setIsSaving(true)

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformName: settings.platformName,
          supportEmail: settings.supportEmail,
          supportPhone: settings.supportPhone,
          commissionRate: Number(settings.commissionRate),
          minBookingAmount: Number(settings.minBookingAmount),
          emailNotifications: settings.emailNotifications,
          smsNotifications: settings.smsNotifications,
          bookingNotifications: settings.bookingNotifications,
          providerVerificationNotifications: settings.providerVerificationNotifications,
          autoApproveProviders: settings.autoApproveProviders,
          maintenanceMode: settings.maintenanceMode,
          adminTwoFactorEnabled: false,
          requireStrongPasswords: true,
          sessionTimeoutMinutes: 60,
        }),
      })

      const payload = (await response.json()) as { message?: string }
      if (!response.ok) {
        setError(payload.message || "Unable to save settings")
        return
      }

      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 3000)
    } catch {
      setError("Unable to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage platform configuration</p>
      </div>

      {isLoading && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading settings...
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {isSaved && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-accent/10 p-3 text-sm text-accent">
          <CheckCircle className="h-4 w-4" />
          Settings saved successfully!
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Platform Name</label>
              <Input
                value={settings.platformName}
                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Support Email</label>
              <Input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Support Phone</label>
              <Input
                value={settings.supportPhone}
                onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-accent" />
              Payment Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Commission Rate (%)</label>
              <Input
                type="number"
                value={settings.commissionRate}
                onChange={(e) => setSettings({ ...settings, commissionRate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Minimum Booking Amount (Rs.)</label>
              <Input
                type="number"
                value={settings.minBookingAmount}
                onChange={(e) => setSettings({ ...settings, minBookingAmount: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleSave} disabled={isSaving || isLoading}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Save All Settings"}
        </Button>
      </div>
    </div>
  )
}
