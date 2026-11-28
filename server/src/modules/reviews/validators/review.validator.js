
import { z } from "zod";

const objectIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid ID."
);

export const createReviewSchema = z.object({
  bookingId: objectIdSchema,
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(10).max(2000),
});

export const reviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  serviceId: objectIdSchema.optional(),
  staffId: objectIdSchema.optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export const reviewManagementQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["PUBLISHED", "HIDDEN"]).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export const updateReviewStatusSchema = z.object({
  status: z.enum(["PUBLISHED", "HIDDEN"]),
});

export const businessResponseSchema = z.object({
  message: z.string().trim().min(2).max(1000),
});
