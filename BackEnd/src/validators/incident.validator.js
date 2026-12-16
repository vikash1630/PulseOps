import { z } from "zod";

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional(),
  severity: z.enum(["critical", "high", "medium", "low"]).optional(),
  serviceId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid service ID")
});

export const updateIncidentSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  severity: z.enum(["critical", "high", "medium", "low"]).optional(),
  status: z.enum(["open", "acknowledged", "investigating", "resolved"]).optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export const assignIncidentSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID")
});