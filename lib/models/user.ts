import mongoose, { Schema, model, models } from "mongoose"

export type UserRole = "customer" | "provider" | "admin"

export interface IUser {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  passwordHash: string
  isEmailVerified: boolean
  isSuperAdmin: boolean
  signupOtpHash?: string
  signupOtpExpiresAt?: Date
  forgotPasswordOtpHash?: string
  forgotPasswordOtpExpiresAt?: Date
  role: UserRole
  phone: string
  location?: string
  serviceCategory?: string
  providerVerified?: boolean
  providerStatus?: "active" | "inactive"
  providerRating?: number
  providerReviews?: number
  providerExperience?: string
  providerPricePerHour?: number
  providerGovIdType?: "aadhaar" | "pan" | "driving_license" | "passport" | "voter_id"
  providerGovIdNumber?: string
  providerGovIdDocumentUrl?: string
  providerGovIdStatus?: "pending" | "verified" | "rejected"
  providerGovIdVerifiedAt?: Date
  about?: string
  availability?: string[]
  availabilityByDay?: Record<string, string[]>
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isSuperAdmin: {
      type: Boolean,
      default: false,
    },
    signupOtpHash: {
      type: String,
    },
    signupOtpExpiresAt: {
      type: Date,
    },
    forgotPasswordOtpHash: {
      type: String,
    },
    forgotPasswordOtpExpiresAt: {
      type: Date,
    },
    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      required: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    serviceCategory: {
      type: String,
      trim: true,
    },
    providerVerified: {
      type: Boolean,
      default: false,
    },
    providerStatus: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    providerRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    providerReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    providerExperience: {
      type: String,
      default: "0 years",
      trim: true,
    },
    providerPricePerHour: {
      type: Number,
      default: 0,
      min: 0,
    },
    providerGovIdType: {
      type: String,
      enum: ["aadhaar", "pan", "driving_license", "passport", "voter_id"],
    },
    providerGovIdNumber: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    providerGovIdDocumentUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },
    providerGovIdStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    providerGovIdVerifiedAt: {
      type: Date,
    },
    about: {
      type: String,
      trim: true,
      maxlength: 1200,
    },
    availability: {
      type: [String],
      default: [],
    },
    availabilityByDay: {
      type: Schema.Types.Mixed,
      default: {},
    },
    avatar: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

export const User = models.User || model<IUser>("User", userSchema)
