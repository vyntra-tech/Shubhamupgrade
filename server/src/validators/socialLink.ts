import { z } from "zod";
import { SOCIAL_PLATFORM_KEYS } from "../constants/site.js";
import { isSafeSocialUrl } from "../utils/security.js";
import { imageAssetSchema } from "./link.js";

export const socialLinkInputSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORM_KEYS),
  label: z.string().trim().min(1, "Display label is required").max(80),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .max(2048)
    .refine((v) => isSafeSocialUrl(v), {
      message: "Enter a valid http://, https://, or mailto: URL",
    }),
  icon: z.string().trim().max(50).optional().default(""),
  customImage: imageAssetSchema.optional(),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(100000).optional(),
});

export const socialLinkUpdateSchema = socialLinkInputSchema.partial();

export const socialLinkReorderSchema = z.object({
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, "At least one social link ID is required"),
});
