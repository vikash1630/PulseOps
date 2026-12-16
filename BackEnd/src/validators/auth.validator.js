import { z } from "zod";

export const registerSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(80, "Name cannot exceed 80 characters"),

    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .transform(value => value.toLowerCase()),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password cannot exceed 72 characters"),

    workspaceName: z
        .string()
        .trim()
        .min(2, "Workspace name must contain at least 2 characters")
        .max(100, "Workspace name cannot exceed 100 characters")
});

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Invalid email address")
        .transform(value => value.toLowerCase()),

    password: z
        .string()
        .min(1, "Password is required")
});