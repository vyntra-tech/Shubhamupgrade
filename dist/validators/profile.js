"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileUpdateSchema = void 0;
const zod_1 = require("zod");
const security_js_1 = require("../utils/security.js");
const link_js_1 = require("./link.js");
exports.profileUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(1, "Profile name is required").max(100),
    username: zod_1.z.string().trim().min(1, "Username is required").max(60),
    bio: zod_1.z.string().trim().max(600).optional().default(""),
    tagline: zod_1.z.string().trim().max(180).optional().default(""),
    profileImage: link_js_1.imageAssetSchema.optional(),
    brandLogo: link_js_1.imageAssetSchema.optional(),
    coverImage: link_js_1.imageAssetSchema.optional(),
    favicon: link_js_1.imageAssetSchema.optional(),
    contactEmail: zod_1.z
        .string()
        .trim()
        .email("Please enter a valid email address")
        .max(180)
        .optional()
        .or(zod_1.z.literal("")),
    footerText: zod_1.z.string().trim().max(300).optional().default(""),
    websiteTitle: zod_1.z.string().trim().max(140).optional().default(""),
    websiteDescription: zod_1.z.string().trim().max(320).optional().default(""),
    whatsappCommunityUrl: zod_1.z
        .string()
        .trim()
        .max(2048)
        .optional()
        .or(zod_1.z.literal(""))
        .refine((v) => !v || (0, security_js_1.isSafeExternalUrl)(v), {
        message: "WhatsApp community URL must start with http:// or https://",
    }),
});
