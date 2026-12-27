"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.linkReorderSchema = exports.linkUpdateSchema = exports.linkInputSchema = exports.imageAssetSchema = void 0;
const zod_1 = require("zod");
const security_js_1 = require("../utils/security.js");
exports.imageAssetSchema = zod_1.z
    .object({
    url: zod_1.z
        .string()
        .trim()
        .max(2048)
        .optional()
        .default("")
        .refine((v) => !v || (0, security_js_1.isSafeImageUrl)(v), {
        message: "Image URL must be a valid GridFS path or http(s) URL",
    }),
    publicId: zod_1.z.string().trim().max(500).optional().default(""),
})
    .default({ url: "", publicId: "" });
exports.linkInputSchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(1, "Link title is required").max(180),
    url: zod_1.z
        .string()
        .trim()
        .min(1, "Destination URL is required")
        .max(2048)
        .refine((v) => (0, security_js_1.isSafeExternalUrl)(v), {
        message: "Destination URL must be a valid http:// or https:// URL",
    }),
    description: zod_1.z.string().trim().max(400).optional().default(""),
    thumbnail: exports.imageAssetSchema.optional(),
    buttonLabel: zod_1.z.string().trim().max(60).optional().default(""),
    isActive: zod_1.z.boolean().optional().default(true),
    isFeatured: zod_1.z.boolean().optional().default(false),
    isPinned: zod_1.z.boolean().optional().default(false),
    displayOrder: zod_1.z.number().int().min(0).max(100000).optional(),
});
exports.linkUpdateSchema = exports.linkInputSchema.partial();
exports.linkReorderSchema = zod_1.z.object({
    orderedIds: zod_1.z.array(zod_1.z.string().trim().min(1)).min(1, "At least one link ID is required"),
});
