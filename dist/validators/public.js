"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRegisterSchema = exports.loginSchema = exports.resourceRequestSchema = exports.newsletterSubscribeSchema = exports.analyticsEventSchema = void 0;
const zod_1 = require("zod");
const security_js_1 = require("../utils/security.js");
exports.analyticsEventSchema = zod_1.z.object({
    eventType: zod_1.z.enum([
        "page_view",
        "resource_view",
        "resource_click",
        "search",
        "reel_view",
        "short_link_click",
    ]),
    path: zod_1.z.string().trim().min(1).max(300),
    resourceId: zod_1.z.string().trim().optional(),
    categoryId: zod_1.z.string().trim().optional(),
    reelId: zod_1.z.string().trim().optional(),
    referrer: zod_1.z.string().trim().max(400).optional(),
    utmSource: zod_1.z.string().trim().max(100).optional(),
    utmMedium: zod_1.z.string().trim().max(100).optional(),
    utmCampaign: zod_1.z.string().trim().max(120).optional(),
    deviceType: zod_1.z.enum(["mobile", "tablet", "desktop", "unknown"]).optional(),
});
exports.newsletterSubscribeSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email("Please enter a valid email address").max(180),
    consentGiven: zod_1.z.literal(true, {
        errorMap: () => ({ message: "Please confirm consent to receive updates" }),
    }),
    source: zod_1.z.string().trim().max(60).optional(),
    website: zod_1.z.string().max(0, "Spam detected").optional(),
});
exports.resourceRequestSchema = zod_1.z.object({
    requesterName: zod_1.z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    requesterEmail: zod_1.z
        .string()
        .trim()
        .email("Please enter a valid email")
        .max(180)
        .optional()
        .or(zod_1.z.literal("")),
    requestType: zod_1.z.enum([
        "internship",
        "job",
        "course",
        "ai-tool",
        "coding-resource",
        "other",
    ]),
    title: zod_1.z.string().trim().min(4, "Please provide a clear title").max(160),
    details: zod_1.z.string().trim().min(10, "Please describe what you are looking for").max(2000),
    referenceUrl: zod_1.z
        .string()
        .trim()
        .optional()
        .or(zod_1.z.literal(""))
        .refine((v) => !v || (0, security_js_1.isSafeExternalUrl)(v), "Invalid reference URL"),
    companyField: zod_1.z.string().max(0, "Spam detected").optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email("Valid email is required").max(180),
    password: zod_1.z.string().min(1, "Password is required").max(128),
});
exports.userRegisterSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(80),
    email: zod_1.z.string().trim().toLowerCase().email().max(180),
    password: zod_1.z.string().min(8, "Password must be at least 8 characters").max(128),
});
