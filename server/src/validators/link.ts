import { z } from "zod";
import { isSafeExternalUrl, isSafeImageUrl } from "../utils/security.js";

export const imageAssetSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(2048)
      .optional()
      .default("")
      .refine((v) => !v || isSafeImageUrl(v), {
        message: "Image URL must be a valid GridFS path or http(s) URL",
      }),
    publicId: z.string().trim().max(500).optional().default(""),
  })
  .default({ url: "", publicId: "" });

export const linkInputSchema = z.object({
  title: z.string().trim().min(1, "Link title is required").max(180),
  url: z
    .string()
    .trim()
    .min(1, "Destination URL is required")
    .max(2048)
    .refine((v) => isSafeExternalUrl(v), {
      message: "Destination URL must be a valid http:// or https:// URL",
    }),
  description: z.string().trim().max(400).optional().default(""),
  thumbnail: imageAssetSchema.optional(),
  buttonLabel: z.string().trim().max(60).optional().default(""),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isPinned: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(100000).optional(),
});

export const linkUpdateSchema = linkInputSchema.partial();

export const linkReorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1, "At least one link ID is required"),
});
