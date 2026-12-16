import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  environment: z.enum(["production", "staging", "development"]).optional()
});

export const updateServiceSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
  environment: z.enum(["production", "staging", "development"]).optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  "At least one field must be provided"
);