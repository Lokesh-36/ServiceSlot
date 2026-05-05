import mongoose, { Schema, model, models } from "mongoose"

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled"

export interface IBooking {
  _id: mongoose.Types.ObjectId
  customerId: string
  customerName: string
  customerPhone: string
  customerAvatar?: string
  providerId: string
  providerName: string
  providerPhone: string
  providerAvatar?: string
  serviceId: string
  serviceName: string
  date: string
  timeSlot: string
  status: BookingStatus
  address: string
  notes?: string
  totalAmount: number
  createdAt: Date
  updatedAt: Date
}

const bookingSchema = new Schema<IBooking>(
  {
    customerId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    customerAvatar: {
      type: String,
      trim: true,
    },
    providerId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    providerName: {
      type: String,
      required: true,
      trim: true,
    },
    providerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    providerAvatar: {
      type: String,
      trim: true,
    },
    serviceId: {
      type: String,
      required: true,
      trim: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
)

bookingSchema.index({ customerId: 1, createdAt: -1 })
bookingSchema.index({ providerId: 1, createdAt: -1 })

export const Booking = models.Booking || model<IBooking>("Booking", bookingSchema)
