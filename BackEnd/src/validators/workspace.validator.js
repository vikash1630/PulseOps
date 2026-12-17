import { z } from "zod";

export const addWorkspaceMemberSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(72)
}).strict();

export const updateWorkspaceMemberRoleSchema = z.object({
  role: z.enum(["admin", "engineer"])
}).strict();