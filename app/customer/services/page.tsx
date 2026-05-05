"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { locations, Service, ServiceProvider } from "@/lib/services-data"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/bookings-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LocationSearchSelect } from "@/components/ui/location-search-select"
import {
  Search,
  MapPin,
  Star,
  Clock,
  CheckCircle,
  X,
  Zap,
  Droplets,
  Sparkles,
  Wind,
  Hammer,
  Paintbrush,
  Bug,
  Wrench,
  Loader2,
} from "lucide-react"
import Image from "next/image"

const iconMap: Record<string, React.ElementType> = {
  Zap,
  Droplets,
  Sparkles,
  Wind,
  Hammer,
  Paintbrush,
  Bug,
  Wrench,
}

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const

type AvailabilityByDay = Partial<Record<(typeof dayNames)[number], string[]>>

type ProviderWithAvailability = ServiceProvider & {
  availabilityByDay?: AvailabilityByDay
  about?: string
}

type ProviderReview = {
  id: string
  customerName: string
  rating: number
  comment: string
  date: string
}

function normalizeLocation(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9,]/g, "")
}

function doesLocationMatch(providerLocation: string, selectedLocation: string) {
  const providerNormalized = normalizeLocation(providerLocation)
  const selectedNormalized = normalizeLocation(selectedLocation)

  if (!providerNormalized || !selectedNormalized) {
    return true
  }

  if (providerNormalized.includes(selectedNormalized) || selectedNormalized.includes(providerNormalized)) {
    return true
  }

  const providerTokens = providerNormalized.split(",").filter(Boolean)
  const selectedTokens = selectedNormalized.split(",").filter(Boolean)

  return selectedTokens.every((token) => providerTokens.some((providerToken) => providerToken.includes(token)))
}

function getDayNameFromDate(dateValue: string) {
  if (!dateValue) return ""
  const parsed = new Date(`${dateValue}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return ""
  return dayNames[parsed.getDay()]
}

export default function ServicesPage() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category") || ""

  const { user } = useAuth()
  const { addBooking } = useBookings()

  const [servicesData, setServicesData] = useState<Service[]>([])
  const [providersData, setProvidersData] = useState<ProviderWithAvailability[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [dataError, setDataError] = useState("")

  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedLocation, setSelectedLocation] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProvider, setSelectedProvider] = useState<ProviderWithAvailability | null>(null)
  const [bookingStep, setBookingStep] = useState<"providers" | "profile" | "datetime" | "confirm" | "success">("providers")
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [bookingError, setBookingError] = useState("")
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false)
  const [providerReviews, setProviderReviews] = useState<ProviderReview[]>([])
  const [isLoadingProviderReviews, setIsLoadingProviderReviews] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      setIsLoadingData(true)
      setDataError("")

      try {
        const [servicesResponse, providersResponse] = await Promise.all([
          fetch("/api/services", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }),
          fetch("/api/providers", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }),
        ])

        const servicesPayload = (await servicesResponse.json()) as {
          message?: string
          services?: Service[]
        }
        const providersPayload = (await providersResponse.json()) as {
          message?: string
          providers?: Array<ProviderWithAvailability & { status?: "active" | "inactive" }>
        }

        if (!servicesResponse.ok) {
          setDataError(servicesPayload.message || "Unable to load services")
          return
        }

        if (!providersResponse.ok) {
          setDataError(providersPayload.message || "Unable to load providers")
          return
        }

        setServicesData(servicesPayload.services || [])
        setProvidersData((providersPayload.providers || []).filter((provider) => provider.status !== "inactive"))
      } catch {
        setDataError("Unable to load services and providers")
      } finally {
        setIsLoadingData(false)
      }
    }

    void loadData()
  }, [])

  useEffect(() => {
    if (user?.location && !selectedLocation) {
      setSelectedLocation(user.location)
    }
  }, [user?.location, selectedLocation])

  const filteredServices = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) {
      return servicesData
    }

    return servicesData.filter((service) => {
      return (
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query)
      )
    })
  }, [searchQuery, servicesData])

  const filteredProviders = useMemo(() => {
    return providersData.filter((provider) => {
      if (selectedCategory && provider.serviceCategory !== selectedCategory) {
        return false
      }
      if (selectedLocation && !doesLocationMatch(provider.location || "", selectedLocation)) {
        return false
      }
      return true
    })
  }, [providersData, selectedCategory, selectedLocation])

  const selectedService = servicesData.find((service) => service.category === selectedCategory)

  const getProviderHourlyRate = (provider: ProviderWithAvailability) => {
    if (provider.pricePerHour > 0) {
      return provider.pricePerHour
    }

    const matchedService = servicesData.find((service) => service.category === provider.serviceCategory)
    return matchedService?.basePrice ?? 0
  }

  const selectedDayName = useMemo(() => getDayNameFromDate(selectedDate), [selectedDate])

  const selectedProviderRate = useMemo(() => {
    if (!selectedProvider) {
      return 0
    }

    return getProviderHourlyRate(selectedProvider)
  }, [selectedProvider, servicesData])

  const availableSlotsForSelectedDate = useMemo(() => {
    if (!selectedProvider || !selectedDayName) {
      return []
    }

    const hasDayWiseAvailability =
      selectedProvider.availabilityByDay && Object.keys(selectedProvider.availabilityByDay).length > 0

    if (hasDayWiseAvailability) {
      const dayWiseSlots = selectedProvider.availabilityByDay?.[selectedDayName]
      return Array.isArray(dayWiseSlots) ? dayWiseSlots : []
    }

    return selectedProvider.availability || []
  }, [selectedProvider, selectedDayName])

  useEffect(() => {
    if (selectedTime && !availableSlotsForSelectedDate.includes(selectedTime)) {
      setSelectedTime("")
    }
  }, [availableSlotsForSelectedDate, selectedTime])

  useEffect(() => {
    const loadProviderReviews = async () => {
      if (!selectedProvider) {
        setProviderReviews([])
        return
      }

      setIsLoadingProviderReviews(true)

      try {
        const response = await fetch(`/api/reviews?scope=provider&providerId=${selectedProvider.id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        })

        const payload = (await response.json()) as { reviews?: ProviderReview[] }
        if (!response.ok || !payload.reviews) {
          setProviderReviews([])
          return
        }

        setProviderReviews(payload.reviews)
      } catch {
        setProviderReviews([])
      } finally {
        setIsLoadingProviderReviews(false)
      }
    }

    void loadProviderReviews()
  }, [selectedProvider])

  const handleBookingSubmit = async () => {
    if (!user || !selectedProvider || !selectedService) return

    setBookingError("")
    setIsSubmittingBooking(true)

    const result = await addBooking({
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone || "",
      customerAvatar: user.avatar?.trim() || undefined,
      providerId: selectedProvider.id,
      providerName: selectedProvider.name,
      providerPhone: selectedProvider.phone,
      providerAvatar: selectedProvider.avatar?.trim() || undefined,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      date: selectedDate,
      timeSlot: selectedTime,
      status: "pending",
      address,
      notes,
      totalAmount: selectedProviderRate,
    })

    setIsSubmittingBooking(false)

    if (!result.success) {
      setBookingError(result.error || "Unable to create booking")
      return
    }

    setBookingStep("success")
  }

  const resetBooking = () => {
    setSelectedProvider(null)
    setBookingStep("providers")
    setSelectedDate("")
    setSelectedTime("")
    setAddress("")
    setNotes("")
  }

  const getMinDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split("T")[0]
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground lg:text-3xl">Browse Services</h1>
        <p className="mt-1 text-muted-foreground">Find and book trusted professionals near you</p>
      </div>

      {dataError && (
        <Card className="mb-6 border-border/50">
          <CardContent className="py-4 text-sm text-destructive">{dataError}</CardContent>
        </Card>
      )}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="w-56">
          <LocationSearchSelect
            value={selectedLocation}
            options={locations}
            placeholder="Search and select location"
            onChange={setSelectedLocation}
            updateValueOnType={false}
            allowEmptyOption
            emptyOptionLabel="All Locations"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory("")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            selectedCategory === ""
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          All Services
        </button>
        {filteredServices.map((service) => {
          const Icon = iconMap[service.icon] || Wrench
          return (
            <button
              key={service.id}
              onClick={() => setSelectedCategory(service.category)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === service.category
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              <Icon className="h-4 w-4" />
              {service.name}
            </button>
          )
        })}
      </div>

      {selectedProvider ? (
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>
              {bookingStep === "success"
                ? "Booking Confirmed!"
                : bookingStep === "profile"
                ? `${selectedProvider.name} Details`
                : `Book ${selectedProvider.name}`}
            </CardTitle>
            {bookingStep !== "success" && (
              <Button variant="ghost" size="icon" onClick={resetBooking}>
                <X className="h-5 w-5" />
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {bookingStep === "profile" && (
              <div className="space-y-6">
                <div className="flex items-center gap-4 rounded-lg bg-muted p-4">
                  <Image
                    src={selectedProvider.avatar || defaultAvatar}
                    alt={selectedProvider.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-lg font-semibold text-foreground">{selectedProvider.name}</p>
                    <p className="text-sm capitalize text-muted-foreground">{selectedProvider.serviceCategory} Expert</p>
                    <div className="mt-1 flex items-center gap-2 text-sm">
                      <span className="flex items-center gap-1 text-accent">
                        <Star className="h-4 w-4 fill-accent" />
                        {selectedProvider.rating.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">({selectedProvider.reviews} reviews)</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-primary">Rs.{selectedProviderRate}/hr</p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-background p-4">
                  <h3 className="mb-3 text-sm font-semibold text-foreground">Provider Details</h3>
                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Name:</span> {selectedProvider.name}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Category:</span> {selectedProvider.serviceCategory}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Rating:</span> {selectedProvider.rating.toFixed(1)} ({selectedProvider.reviews} reviews)
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Experience:</span> {selectedProvider.experience}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Location:</span> {selectedProvider.location || "-"}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Verification:</span> {selectedProvider.verified ? "Verified" : "Not verified"}
                    </p>
                    <p className="text-muted-foreground sm:col-span-2">
                      <span className="font-medium text-foreground">Bio:</span>{" "}
                      {selectedProvider.about && selectedProvider.about.trim().length > 0
                        ? selectedProvider.about
                        : "No bio provided yet."}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-background p-4">
                  <h3 className="mb-3 text-sm font-semibold text-foreground">Customer Reviews</h3>

                  {isLoadingProviderReviews ? (
                    <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading reviews...
                    </div>
                  ) : providerReviews.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No reviews available yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {providerReviews.slice(0, 4).map((review) => (
                        <div key={review.id} className="rounded-lg border border-border p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-foreground">{review.customerName}</p>
                            <p className="text-xs text-muted-foreground">{new Date(review.date).toLocaleDateString()}</p>
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < review.rating ? "fill-accent text-accent" : "text-muted"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {review.comment && review.comment.trim().length > 0
                              ? review.comment
                              : "No written feedback."}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={resetBooking}>
                    Back to Providers
                  </Button>
                  <Button className="flex-1" onClick={() => setBookingStep("datetime")}>
                    Book This Provider
                  </Button>
                </div>
              </div>
            )}

            {bookingStep === "datetime" && (
              <div className="space-y-6">
                <div className="flex items-center gap-4 rounded-lg bg-muted p-4">
                  <Image
                    src={selectedProvider.avatar || defaultAvatar}
                    alt={selectedProvider.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-foreground">{selectedProvider.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedService?.name}</p>
                    <p className="text-sm font-medium text-primary">Rs.{selectedProviderRate}/hr</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Select Date</label>
                    <Input
                      type="date"
                      min={getMinDate()}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Select Time Slot</label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      disabled={!selectedDate || availableSlotsForSelectedDate.length === 0}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">{selectedDate ? "Choose a time" : "Select date first"}</option>
                      {availableSlotsForSelectedDate.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    {selectedDate && availableSlotsForSelectedDate.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        Provider is not available on {selectedDayName}.
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Service Address</label>
                  <Input
                    placeholder="Enter your complete address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Additional Notes (Optional)</label>
                  <textarea
                    placeholder="Describe your issue or any special requirements..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="flex min-h-25 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setBookingStep("providers")}>
                    Back
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={!selectedDate || !selectedTime || !address}
                    onClick={() => setBookingStep("confirm")}
                  >
                    Continue to Confirm
                  </Button>
                </div>
              </div>
            )}

            {bookingStep === "confirm" && (
              <div className="space-y-6">
                {bookingError && (
                  <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{bookingError}</div>
                )}
                <div className="rounded-lg border border-border p-4">
                  <h3 className="mb-4 font-semibold text-foreground">Booking Summary</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium text-foreground">{selectedService?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Provider</span>
                      <span className="font-medium text-foreground">{selectedProvider.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-medium text-foreground">{selectedDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time</span>
                      <span className="font-medium text-foreground">{selectedTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Address</span>
                      <span className="max-w-50 text-right font-medium text-foreground">{address}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3">
                      <span className="font-medium text-foreground">Per Hour Price</span>
                      <span className="font-bold text-primary">Rs.{selectedProviderRate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setBookingStep("datetime")}>
                    Back
                  </Button>
                  <Button className="flex-1" onClick={handleBookingSubmit} disabled={isSubmittingBooking}>
                    {isSubmittingBooking ? "Submitting..." : "Confirm Booking"}
                  </Button>
                </div>
              </div>
            )}

            {bookingStep === "success" && (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
                  <CheckCircle className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Booking Successful!</h3>
                <p className="mt-2 text-muted-foreground">
                  Your booking with {selectedProvider.name} has been confirmed for {selectedDate} at {selectedTime}.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Button variant="outline" onClick={resetBooking}>
                    Book Another Service
                  </Button>
                  <Button onClick={() => (window.location.href = "/customer/bookings")}>View My Bookings</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {selectedCategory ? `${selectedService?.name} Providers` : "Available Service Providers"}
            {selectedLocation && ` in ${selectedLocation}`}
          </h2>

          {isLoadingData ? (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center text-muted-foreground">
                <div className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading services...
                </div>
              </CardContent>
            </Card>
          ) : filteredProviders.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="mb-4 h-12 w-12 text-muted-foreground" />
                <h3 className="text-lg font-medium text-foreground">No providers found</h3>
                <p className="mt-1 text-sm text-muted-foreground">Try changing your filters or location</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredProviders.map((provider) => (
                <Card key={provider.id} className="border-border/50 transition-colors hover:border-primary/30">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={provider.avatar || defaultAvatar}
                        alt={provider.name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{provider.name}</h3>
                          {provider.verified && <CheckCircle className="h-4 w-4 text-accent" />}
                        </div>
                        <p className="text-sm capitalize text-muted-foreground">{provider.serviceCategory} Expert</p>
                        <div className="mt-1 flex items-center gap-3 text-sm">
                          <span className="flex items-center gap-1 text-accent">
                            <Star className="h-4 w-4 fill-accent" />
                            {provider.rating.toFixed(1)}
                          </span>
                          <span className="text-muted-foreground">({provider.reviews} reviews)</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {provider.location || "-"}
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {provider.experience}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-semibold text-primary">Rs.{getProviderHourlyRate(provider)}/hr</span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedProvider(provider)
                            setSelectedCategory(provider.serviceCategory)
                            setBookingStep("profile")
                          }}
                        >
                          View Profile
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedProvider(provider)
                            setSelectedCategory(provider.serviceCategory)
                            setBookingStep("datetime")
                          }}
                        >
                          Book Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
