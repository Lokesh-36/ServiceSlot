import mongoose, { Schema, model, models } from "mongoose"

export interface IReview {
  _id: mongoose.Types.ObjectId
  bookingId: string
  customerId: string
  customerName: string
  providerId: string
  providerName: string
  serviceId: string
  serviceName: string
  rating: number
  comment?: string
  createdAt: Date
  updatedAt: Date
}

const reviewSchema = new Schema<IReview>(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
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
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 600,
    },
  },
  {
    timestamps: true,
  }
)

reviewSchema.index({ providerId: 1, createdAt: -1 })
reviewSchema.index({ customerId: 1, createdAt: -1 })

export const Review = models.Review || model<IReview>("Review", reviewSchema)
