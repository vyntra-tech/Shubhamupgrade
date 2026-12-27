import { z } from "zod";
import { isSafeExternalUrl } from "../utils/security.js";
import { imageAssetSchema } from "./link.js";

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, "Profile name is required").max(100),
  username: z.string().trim().min(1, "Username is required").max(60),
  bio: z.string().trim().max(600).optional().default(""),
  tagline: z.string().trim().max(180).optional().default(""),
  profileImage: imageAssetSchema.optional(),
  brandLogo: imageAssetSchema.optional(),
  coverImage: imageAssetSchema.optional(),
  favicon: imageAssetSchema.optional(),
  contactEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(180)
    .optional()
    .or(z.literal("")),
  footerText: z.string().trim().max(300).optional().default(""),
  websiteTitle: z.string().trim().max(140).optional().default(""),
  websiteDescription: z.string().trim().max(320).optional().default(""),
  whatsappCommunityUrl: z
    .string()
    .trim()
    .max(2048)
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || isSafeExternalUrl(v), {
      message: "WhatsApp community URL must start with http:// or https://",
    }),
});
