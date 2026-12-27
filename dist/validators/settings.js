"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAccountUpdateSchema = exports.integrationSettingsSchema = exports.seoSettingsSchema = exports.themeSettingsSchema = void 0;
const zod_1 = require("zod");
const security_js_1 = require("../utils/security.js");
const hexColor = zod_1.z
    .string()
    .trim()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Invalid hex color");
exports.themeSettingsSchema = zod_1.z.object({
    primaryColor: hexColor,
    backgroundColor: hexColor,
    secondaryBackgroundColor: hexColor,
    accentColor: hexColor,
    secondaryAccentColor: hexColor,
    headingColor: hexColor,
    textColor: hexColor,
    borderColor: hexColor,
    successColor: hexColor,
    errorColor: hexColor,
    cardStyle: zod_1.z.enum(["elevated", "bordered", "flat"]),
    borderRadius: zod_1.z.enum(["md", "lg", "xl", "2xl"]),
    fontHeading: zod_1.z.enum(["Poppins", "Inter", "Plus Jakarta Sans"]),
    fontBody: zod_1.z.enum(["Inter", "Poppins", "DM Sans"]),
    buttonStyle: zod_1.z.enum(["rounded", "pill", "square"]),
    profileLayout: zod_1.z.enum(["centered", "split"]),
    sectionVisibility: zod_1.z.record(zod_1.z.string(), zod_1.z.boolean()),
    sectionOrder: zod_1.z.array(zod_1.z.string()).min(1).max(20),
});
exports.seoSettingsSchema = zod_1.z.object({
    siteName: zod_1.z.string().trim().min(2).max(100),
    siteUrl: zod_1.z
        .string()
        .trim()
        .refine((v) => (0, security_js_1.isSafeExternalUrl)(v), "Site URL must be a valid http/https URL"),
    defaultTitle: zod_1.z.string().trim().min(4).max(120),
    titleTemplate: zod_1.z.string().trim().min(2).max(80),
    defaultDescription: zod_1.z.string().trim().min(10).max(320),
    ogImageUrl: zod_1.z
        .string()
        .trim()
        .optional()
        .or(zod_1.z.literal(""))
        .refine((v) => !v || (0, security_js_1.isSafeExternalUrl)(v), "Invalid OG image URL"),
    twitterHandle: zod_1.z.string().trim().max(40).optional().or(zod_1.z.literal("")),
    googleSiteVerification: zod_1.z.string().trim().max(120).optional().or(zod_1.z.literal("")),
    keywords: zod_1.z.array(zod_1.z.string().trim().min(1).max(50)).max(30).default([]),
    enableStructuredData: zod_1.z.boolean().default(true),
});
exports.integrationSettingsSchema = zod_1.z.object({
    aiToolsEnabled: zod_1.z.boolean().default(false),
    aiModules: zod_1.z.object({
        resumeBuilder: zod_1.z.boolean().default(false),
        atsChecker: zod_1.z.boolean().default(false),
        coverLetter: zod_1.z.boolean().default(false),
        interviewPrep: zod_1.z.boolean().default(false),
        roadmapGenerator: zod_1.z.boolean().default(false),
        linkedinBio: zod_1.z.boolean().default(false),
        githubReadme: zod_1.z.boolean().default(false),
        codeGenius: zod_1.z.boolean().default(false),
    }),
    instagramAutomationEnabled: zod_1.z.boolean().default(false),
    instagramAccountHandle: zod_1.z.string().trim().max(60).optional().or(zod_1.z.literal("")),
    monetizationEnabled: zod_1.z.boolean().default(false),
    defaultAffiliateDisclosure: zod_1.z.string().trim().max(500).default(""),
});
exports.adminAccountUpdateSchema = zod_1.z
    .object({
    name: zod_1.z.string().trim().min(2).max(80).optional(),
    currentPassword: zod_1.z.string().min(1).optional(),
    newPassword: zod_1.z
        .string()
        .min(10, "New password must be at least 10 characters")
        .max(128)
        .optional(),
})
    .refine((data) => !(data.newPassword && !data.currentPassword), {
    message: "Current password is required to change password",
    path: ["currentPassword"],
});
