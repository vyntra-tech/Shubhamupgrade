"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourceBulkActionSchema = exports.resourceInputSchema = void 0;
const zod_1 = require("zod");
const site_js_1 = require("../constants/site.js");
const security_js_1 = require("../utils/security.js");
const optionalUrlSchema = zod_1.z
    .string()
    .trim()
    .optional()
    .or(zod_1.z.literal(""))
    .refine((val) => !val || (0, security_js_1.isSafeExternalUrl)(val), {
    message: "Must be a valid http:// or https:// URL",
});
const optionalDateSchema = zod_1.z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: "Invalid date format",
});
exports.resourceInputSchema = zod_1.z.object({
    title: zod_1.z.string().trim().min(3, "Title must be at least 3 characters").max(180),
    slug: zod_1.z
        .string()
        .trim()
        .min(2, "Slug must be at least 2 characters")
        .max(160)
        .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
        .optional(),
    categoryId: zod_1.z.string().trim().min(1, "Category is required"),
    resourceType: zod_1.z.enum(site_js_1.RESOURCE_TYPES),
    companyName: zod_1.z.string().trim().max(120).optional().or(zod_1.z.literal("")),
    companyLogoUrl: optionalUrlSchema,
    thumbnailUrl: optionalUrlSchema,
    coverImageUrl: optionalUrlSchema,
    shortDescription: zod_1.z
        .string()
        .trim()
        .min(10, "Short description must be at least 10 characters")
        .max(400),
    fullDescription: zod_1.z
        .string()
        .trim()
        .min(20, "Full description must be at least 20 characters")
        .max(20000),
    officialWebsiteUrl: optionalUrlSchema,
    applicationUrl: optionalUrlSchema,
    stipendOrSalary: zod_1.z.string().trim().max(120).optional().or(zod_1.z.literal("")),
    isPaid: zod_1.z.boolean().default(false),
    pricingLabel: zod_1.z.string().trim().max(60).optional().or(zod_1.z.literal("")),
    eligibility: zod_1.z.string().trim().max(500).optional().or(zod_1.z.literal("")),
    experienceLevel: zod_1.z.enum(site_js_1.EXPERIENCE_LEVELS).default("all-levels"),
    requiredSkills: zod_1.z.array(zod_1.z.string().trim().min(1).max(60)).max(30).default([]),
    duration: zod_1.z.string().trim().max(100).optional().or(zod_1.z.literal("")),
    location: zod_1.z.string().trim().max(120).optional().or(zod_1.z.literal("")),
    workMode: zod_1.z.enum(site_js_1.WORK_MODES).default("remote"),
    selectionProcess: zod_1.z.string().trim().max(4000).optional().or(zod_1.z.literal("")),
    applicationProcess: zod_1.z.string().trim().max(4000).optional().or(zod_1.z.literal("")),
    applicationDeadline: optionalDateSchema,
    officialSourceUrl: optionalUrlSchema,
    lastVerifiedDate: optionalDateSchema,
    tags: zod_1.z.array(zod_1.z.string().trim().min(1).max(50)).max(25).default([]),
    relatedReelId: zod_1.z.string().trim().optional().nullable(),
    isFeatured: zod_1.z.boolean().default(false),
    isPinned: zod_1.z.boolean().default(false),
    isVerified: zod_1.z.boolean().default(false),
    isSponsored: zod_1.z.boolean().default(false),
    isAffiliate: zod_1.z.boolean().default(false),
    sponsorLabel: zod_1.z.string().trim().max(60).optional().or(zod_1.z.literal("")),
    displayOrder: zod_1.z.number().int().min(0).max(100000).default(0),
    status: zod_1.z.enum(site_js_1.RESOURCE_STATUSES).default("draft"),
    scheduledPublishAt: optionalDateSchema,
    expiresAt: optionalDateSchema,
    seoTitle: zod_1.z.string().trim().max(160).optional().or(zod_1.z.literal("")),
    seoDescription: zod_1.z.string().trim().max(320).optional().or(zod_1.z.literal("")),
});
exports.resourceBulkActionSchema = zod_1.z.object({
    ids: zod_1.z.array(zod_1.z.string().trim().min(1)).min(1).max(100),
    action: zod_1.z.enum(["publish", "unpublish", "archive", "delete", "change_category"]),
    categoryId: zod_1.z.string().trim().optional(),
});
