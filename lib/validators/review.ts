import { z } from "zod"

export const createReviewSchema = z.object({
  bookingId: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(600).optional(),
})

export type CreateReviewInput = z.infer<typeof createReviewSchema>
