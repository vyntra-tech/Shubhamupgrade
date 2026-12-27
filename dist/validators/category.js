"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryDeleteSchema = exports.categoryInputSchema = void 0;
const zod_1 = require("zod");
exports.categoryInputSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Category name must be at least 2 characters").max(60),
    slug: zod_1.z
        .string()
        .trim()
        .min(2)
        .max(80)
        .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens")
        .optional(),
    description: zod_1.z.string().trim().max(300).optional().or(zod_1.z.literal("")),
    icon: zod_1.z.string().trim().min(1).max(40).default("Folder"),
    color: zod_1.z
        .string()
        .trim()
        .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Must be a valid hex color")
        .default("#FF6B00"),
    displayOrder: zod_1.z.number().int().min(0).max(10000).default(0),
    isEnabled: zod_1.z.boolean().default(true),
});
exports.categoryDeleteSchema = zod_1.z.object({
    reassignToCategoryId: zod_1.z.string().trim().optional(),
});
