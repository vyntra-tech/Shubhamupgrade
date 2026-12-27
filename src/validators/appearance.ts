import { z } from "zod";
import {
  BORDER_RADII,
  FONT_FAMILIES,
  LINK_LAYOUTS,
  PROFILE_IMAGE_SIZES,
} from "../constants/site.js";
import { imageAssetSchema } from "./link.js";

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color (e.g. #FF6B00)");

export const appearanceUpdateSchema = z.object({
  pageBackgroundColor: hexColorSchema,
  backgroundImage: imageAssetSchema.optional(),
  primaryAccentColor: hexColorSchema,
  secondaryAccentColor: hexColorSchema,
  textColor: hexColorSchema,
  mutedTextColor: hexColorSchema,
  cardBackgroundColor: hexColorSchema,
  buttonColor: hexColorSchema,
  buttonTextColor: hexColorSchema,
  fontFamily: z.enum(FONT_FAMILIES),
  cardBorderRadius: z.enum(BORDER_RADII),
  profileImageSize: z.enum(PROFILE_IMAGE_SIZES),
  showCoverBanner: z.boolean(),
  showSocialIcons: z.boolean(),
  showFooter: z.boolean(),
  linkLayout: z.enum(LINK_LAYOUTS),
});
