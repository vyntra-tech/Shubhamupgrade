"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socialLinkReorderSchema = exports.socialLinkUpdateSchema = exports.socialLinkInputSchema = void 0;
const zod_1 = require("zod");
const site_js_1 = require("../constants/site.js");
const security_js_1 = require("../utils/security.js");
const link_js_1 = require("./link.js");
exports.socialLinkInputSchema = zod_1.z.object({
    platform: zod_1.z.enum(site_js_1.SOCIAL_PLATFORM_KEYS),
    label: zod_1.z.string().trim().min(1, "Display label is required").max(80),
    url: zod_1.z
        .string()
        .trim()
        .min(1, "URL is required")
        .max(2048)
        .refine((v) => (0, security_js_1.isSafeSocialUrl)(v), {
        message: "Enter a valid http://, https://, or mailto: URL",
    }),
    icon: zod_1.z.string().trim().max(50).optional().default(""),
    customImage: link_js_1.imageAssetSchema.optional(),
    isActive: zod_1.z.boolean().optional().default(true),
    displayOrder: zod_1.z.number().int().min(0).max(100000).optional(),
});
exports.socialLinkUpdateSchema = exports.socialLinkInputSchema.partial();
exports.socialLinkReorderSchema = zod_1.z.object({
    orderedIds: zod_1.z
        .array(zod_1.z.string().trim().min(1))
        .min(1, "At least one social link ID is required"),
});
