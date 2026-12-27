"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appearanceUpdateSchema = void 0;
const zod_1 = require("zod");
const site_js_1 = require("../constants/site.js");
const link_js_1 = require("./link.js");
const hexColorSchema = zod_1.z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color (e.g. #FF6B00)");
exports.appearanceUpdateSchema = zod_1.z.object({
    pageBackgroundColor: hexColorSchema,
    backgroundImage: link_js_1.imageAssetSchema.optional(),
    primaryAccentColor: hexColorSchema,
    secondaryAccentColor: hexColorSchema,
    textColor: hexColorSchema,
    mutedTextColor: hexColorSchema,
    cardBackgroundColor: hexColorSchema,
    buttonColor: hexColorSchema,
    buttonTextColor: hexColorSchema,
    fontFamily: zod_1.z.enum(site_js_1.FONT_FAMILIES),
    cardBorderRadius: zod_1.z.enum(site_js_1.BORDER_RADII),
    profileImageSize: zod_1.z.enum(site_js_1.PROFILE_IMAGE_SIZES),
    showCoverBanner: zod_1.z.boolean(),
    showSocialIcons: zod_1.z.boolean(),
    showFooter: zod_1.z.boolean(),
    linkLayout: zod_1.z.enum(site_js_1.LINK_LAYOUTS),
});
