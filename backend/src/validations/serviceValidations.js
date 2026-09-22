import { z } from "zod";

export const serviceCategories = [
  "House Cleaning",
  "Plumbing",
  "Electrical",
  "Landscaping",
];

export const createServiceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.enum(serviceCategories),
  location: z.string().min(1, "Location is required"),
  price: z.number().positive("Price must be greater than 0"),
});

export const updateServiceSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  category: z.enum(serviceCategories),
  location: z.string().min(1, "Location is required"),
  price: z.number().positive("Price must be greater than 0"),
});

export const getServicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  category: z.enum(serviceCategories).optional(),
  location: z.string().optional(),
  sort: z.enum(["price", "createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  search: z.string().trim().min(1).max(100).optional(),
});
