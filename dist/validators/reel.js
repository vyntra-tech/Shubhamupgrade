"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reelInputSchema = void 0;
const zod_1 = require("zod");
const security_js_1 = require("../utils/security.js");
const safeUrl = zod_1.z
    .string()
    .trim()
    .refine((val) => (0, security_js_1.isSafeExternalUrl)(val), "Must be a valid http:// or https:// URL");
const optionalSafeUrl = zod_1.z
    .string()
    .trim()
    .optional()
    .or(zod_1.z.literal(""))
    .refine((val) => !val || (0, security_js_1.isSafeExternalUrl)(val), "Must be a valid http:// or https:// URL");
exports.reelInputSchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(3, "Reel title must be at least 3 characters").max(160),
    slug: zod_1.z
        .string()
        .trim()
        .min(2, "Short link slug must be at least 2 characters")
        .max(80)
        .regex(/^[a-z0-9-]+$/, "Short link slug may only contain lowercase letters, numbers, and hyphens"),
    platform: zod_1.z.enum(["instagram", "youtube"]),
    reelUrl: safeUrl,
    thumbnailUrl: optionalSafeUrl,
    description: zod_1.z.string().trim().min(5, "Description is required").max(1000),
    commentKeyword: zod_1.z.string().trim().max(40).optional().or(zod_1.z.literal("")),
    dmTemplate: zod_1.z.string().trim().max(600).optional().or(zod_1.z.literal("")),
    publishedAt: zod_1.z
        .string()
        .trim()
        .optional()
        .refine((val) => !val || !Number.isNaN(Date.parse(val)), "Invalid date"),
    isFeatured: zod_1.z.boolean().default(false),
    isPublished: zod_1.z.boolean().default(true),
    resourceIds: zod_1.z.array(zod_1.z.string().trim().min(1)).max(50).default([]),
});
