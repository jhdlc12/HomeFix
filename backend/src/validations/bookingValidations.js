import { z } from "zod";

export const createBookingSchema = z.object({
  service: z
    .string()
    .min(1, "Service is required")
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid service ID"),
  scheduledDate: z.string().min(1, "Scheduled date is required"),
});

export const bookingIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid booking ID"),
});
