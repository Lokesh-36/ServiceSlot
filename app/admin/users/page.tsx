"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, Users, Mail, Phone, MapPin,
  Calendar, CheckCircle, Loader2
} from "lucide-react"

type AdminUser = {
  id: string
  name: string
  email: string
  phone: string
  location?: string
  avatar?: string
  role: "customer" | "provider" | "admin"
  isEmailVerified: boolean
  joinedDate: string
}

export default function AdminUsersPage() {
  const defaultAvatar =
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face"
  const [searchQuery, setSearchQuery] = useState("")
  const [users, setUsers] = useState<AdminUser[]>([])
  const [currentUserId, setCurrentUserId] = useState("")
  const [currentUserIsSuperAdmin, setCurrentUserIsSuperAdmin] = useState(false)
  const [adminCount, setAdminCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [busyEmail, setBusyEmail] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState("")

  useEffect(() => {
    const loadUsers = async () => {
      setIsLoading(true)
      setActionMessage("")

      try {
        const response = await fetch("/api/admin/users", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as {
          message?: string
          users?: AdminUser[]
          currentUserId?: string
          currentUserIsSuperAdmin?: boolean
          adminCount?: number
        }
        if (!response.ok) {
          setActionMessage(payload.message || "Unable to load users")
          setUsers([])
          return
        }

        setUsers(payload.users || [])
        setCurrentUserId(payload.currentUserId || "")
        setCurrentUserIsSuperAdmin(Boolean(payload.currentUserIsSuperAdmin))
        setAdminCount(payload.adminCount || 0)
      } catch {
        setActionMessage("Unable to load users")
      } finally {
        setIsLoading(false)
      }
    }

    void loadUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) {
      return users
    }

    return users.filter((user) => {
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.location || "").toLowerCase().includes(query)
      )
    })
  }, [searchQuery, users])

  const formatJoinedDate = (value: string) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return "-"
    }
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    })
  }

  const handleRoleChange = async (targetUser: AdminUser, makeAdmin: boolean) => {
    if (!currentUserIsSuperAdmin) {
      setActionMessage("Only super admin can change admin roles")
      return
    }

    if (!makeAdmin) {
      if (targetUser.id === currentUserId) {
        setActionMessage("You cannot remove admin role from your own account")
        return
      }

      if (adminCount <= 1) {
        setActionMessage("Cannot remove admin role from the last admin")
        return
      }
    }

    const email = targetUser.email
    setActionMessage("")
    setBusyEmail(email)

    try {
      const endpoint = makeAdmin ? "/api/admin/users/promote" : "/api/admin/users/demote"
      const body = makeAdmin ? { email } : { email, role: "customer" }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const payload = (await response.json()) as { message?: string }
      if (!response.ok) {
        setActionMessage(payload.message || "Unable to update user role")
        return
      }

      setUsers((prev) =>
        prev.map((user) =>
          user.email === email
            ? { ...user, role: makeAdmin ? "admin" : "customer" }
            : user
        )
      )

      setAdminCount((prev) => {
        if (makeAdmin) {
          return prev + 1
        }
        return Math.max(0, prev - 1)
      })

      setActionMessage(payload.message || "Role updated successfully")
    } catch {
      setActionMessage("Unable to update user role")
    } finally {
      setBusyEmail(null)
    }
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Users</h1>
          <p className="mt-1 text-muted-foreground">Manage users and admin access</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <span className="font-semibold text-foreground">{users.length}</span>
          <span className="text-sm text-muted-foreground">Total</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {!currentUserIsSuperAdmin && (
          <p className="mt-3 text-sm text-muted-foreground">
            Super admin permission required to make or remove admins.
          </p>
        )}
        {actionMessage && (
          <p className="mt-3 text-sm text-muted-foreground">{actionMessage}</p>
        )}
      </div>

      <Card className="border-border/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">User</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Joined</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading users...
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">
                      No users found
                    </td>
                  </tr>
                ) : filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Image
                          src={user.avatar || defaultAvatar}
                          alt={user.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-sm">
                        <p className="flex items-center gap-1 text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </p>
                        <p className="flex items-center gap-1 text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {user.phone}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {user.location || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatJoinedDate(user.joinedDate)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {user.role === "admin" ? "Admin" : user.role === "provider" ? "Provider" : "Customer"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                        user.isEmailVerified
                          ? "bg-accent/20 text-accent"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {user.isEmailVerified ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <Users className="h-3 w-3" />
                        )}
                        {user.isEmailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.role !== "admin" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busyEmail === user.email || !currentUserIsSuperAdmin}
                            onClick={() => void handleRoleChange(user, true)}
                          >
                            {currentUserIsSuperAdmin ? "Make Admin" : "Super Admin Only"}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={
                              !currentUserIsSuperAdmin ||
                              busyEmail === user.email ||
                              user.id === currentUserId ||
                              adminCount <= 1
                            }
                            onClick={() => void handleRoleChange(user, false)}
                          >
                            {!currentUserIsSuperAdmin
                              ? "Super Admin Only"
                              : user.id === currentUserId
                              ? "Current Admin"
                              : adminCount <= 1
                                ? "Last Admin"
                                : "Remove Admin"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
