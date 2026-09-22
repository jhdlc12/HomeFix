import { z } from "zod";

export const createBookingSchema = z.object({
  service: z
    .string()
    .min(1, "Service is required")
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid service ID"),
  scheduledDate: z.coerce.date({
    error: "Invalid scheduled date",
  }),
});

export const bookingIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid booking ID"),
});
