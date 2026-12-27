import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const accountUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  currentPassword: z.string().min(1, "Current password is required to make changes"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(100)
    .optional()
    .or(z.literal("")),
});
