import { Schema, model, models } from "mongoose"

export interface IAdminSettings {
  key: "global"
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
  adminTwoFactorEnabled: boolean
  requireStrongPasswords: boolean
  sessionTimeoutMinutes: number
  createdAt: Date
  updatedAt: Date
}

const adminSettingsSchema = new Schema<IAdminSettings>(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
      index: true,
    },
    platformName: {
      type: String,
      required: true,
      trim: true,
      default: "ServiceSlot",
      maxlength: 120,
    },
    supportEmail: {
      type: String,
      required: true,
      trim: true,
      default: "support@serviceslot.com",
    },
    supportPhone: {
      type: String,
      required: true,
      trim: true,
      default: "+91 98765 43210",
      maxlength: 30,
    },
    commissionRate: {
      type: Number,
      required: true,
      default: 15,
      min: 0,
      max: 100,
    },
    minBookingAmount: {
      type: Number,
      required: true,
      default: 200,
      min: 0,
    },
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    smsNotifications: {
      type: Boolean,
      default: true,
    },
    bookingNotifications: {
      type: Boolean,
      default: true,
    },
    providerVerificationNotifications: {
      type: Boolean,
      default: true,
    },
    autoApproveProviders: {
      type: Boolean,
      default: false,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    adminTwoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    requireStrongPasswords: {
      type: Boolean,
      default: true,
    },
    sessionTimeoutMinutes: {
      type: Number,
      default: 60,
      min: 15,
      max: 1440,
    },
  },
  {
    timestamps: true,
  }
)

export const AdminSettings =
  models.AdminSettings || model<IAdminSettings>("AdminSettings", adminSettingsSchema)
