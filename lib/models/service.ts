import mongoose, { Schema, model, models } from "mongoose"

export interface IService {
  _id: mongoose.Types.ObjectId
  name: string
  description: string
  icon: string
  category: string
  basePrice: number
  image: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const serviceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 280,
    },
    icon: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

export const Service = models.Service || model<IService>("Service", serviceSchema)
