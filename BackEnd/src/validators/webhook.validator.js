import { z } from "zod";

export const webhookAlertSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(2000).optional(),
  severity: z.enum(["critical", "high", "medium", "low"]).optional()
}).strict();