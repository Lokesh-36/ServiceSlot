import { z } from "zod"

const roleSchema = z.enum(["customer", "provider", "admin"])
const publicSignupRoleSchema = z.enum(["customer", "provider"])

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must be at most 64 characters")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[0-9]/, "Password must include a number")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character")

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")

const providerGovIdTypeSchema = z.literal("aadhaar")

export const signupSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    password: passwordSchema,
    role: publicSignupRoleSchema,
    phone: phoneSchema,
    location: z.string().trim().min(2).max(120),
    serviceCategory: z.string().trim().max(80).optional(),
    avatar: z.string().trim().min(1, "Profile photo is required"),
    providerGovIdType: providerGovIdTypeSchema.optional(),
    providerGovIdNumber: z
      .string()
      .trim()
      .regex(/^\d{12}$/, "Aadhaar number must be exactly 12 digits")
      .optional(),
    providerGovIdDocumentUrl: z
      .string()
      .trim()
      .min(1, "Gov ID document is required")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role !== "provider") {
      return
    }

    if (!data.serviceCategory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Service category is required for providers",
        path: ["serviceCategory"],
      })
    }

    if (!data.avatar) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Profile photo is required for providers",
        path: ["avatar"],
      })
    }

    if (!data.providerGovIdType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Aadhaar type is required for providers",
        path: ["providerGovIdType"],
      })
    }

    if (!data.providerGovIdNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Aadhaar number is required for providers",
        path: ["providerGovIdNumber"],
      })
    }

    if (!data.providerGovIdDocumentUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Aadhaar photo is required for providers",
        path: ["providerGovIdDocumentUrl"],
      })
    }

  })

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(64),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
})

export const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().length(6),
  password: passwordSchema,
})

export const verifySignupOtpSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().length(6),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type VerifySignupOtpInput = z.infer<typeof verifySignupOtpSchema>
