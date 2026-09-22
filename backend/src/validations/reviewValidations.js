import { z } from "zod";

export const createReviewSchema = z.object({
  booking: z.string().min(1, "Booking is required"),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(1, "Comment is required")
    .max(1000, "Comment must not exceed 1000 characters"),
});
