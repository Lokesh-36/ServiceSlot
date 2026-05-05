import { z } from "zod"

export const bookingStatusSchema = z.enum(["pending", "confirmed", "completed", "cancelled"])

const optionalAvatarSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine(
    (value) =>
      !value ||
      /^https?:\/\//i.test(value) ||
      value.startsWith("/"),
    {
      message: "Avatar must be a valid URL or a relative image path",
    }
  )

export const createBookingSchema = z.object({
  customerId: z.string().trim().min(1),
  customerName: z.string().trim().min(2).max(100),
  customerPhone: z.string().trim().min(8).max(20),
  customerAvatar: optionalAvatarSchema,
  providerId: z.string().trim().min(1),
  providerName: z.string().trim().min(2).max(100),
  providerPhone: z.string().trim().regex(/^\d{10}$/),
  providerAvatar: optionalAvatarSchema,
  serviceId: z.string().trim().min(1),
  serviceName: z.string().trim().min(2).max(120),
  date: z.string().trim().min(1),
  timeSlot: z.string().trim().min(1),
  status: bookingStatusSchema.default("pending"),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  totalAmount: z.number().min(0),
})

export const updateBookingStatusSchema = z.object({
  status: bookingStatusSchema,
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>
