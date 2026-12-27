"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminProfile = getAdminProfile;
exports.updateAdminProfile = updateAdminProfile;
exports.getAdminSettings = getAdminSettings;
exports.updateAdminSettings = updateAdminSettings;
exports.getAdminAccount = getAdminAccount;
exports.updateAdminAccount = updateAdminAccount;
exports.getAdminAnalytics = getAdminAnalytics;
exports.listAdminSubscribers = listAdminSubscribers;
exports.deleteAdminSubscriber = deleteAdminSubscriber;
exports.listAdminRequests = listAdminRequests;
exports.updateAdminRequest = updateAdminRequest;
exports.deleteAdminRequest = deleteAdminRequest;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const env_js_1 = require("../config/env.js");
const site_js_1 = require("../constants/site.js");
const index_js_1 = require("../models/index.js");
const auth_js_1 = require("../middleware/auth.js");
const analytics_service_js_1 = require("../services/analytics.service.js");
const bootstrap_service_js_1 = require("../services/bootstrap.service.js");
const cloudinary_service_js_1 = require("../services/cloudinary.service.js");
const newsletter_service_js_1 = require("../services/newsletter.service.js");
const profile_js_1 = require("../validators/profile.js");
const settings_js_1 = require("../validators/settings.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const timezone_js_1 = require("../utils/timezone.js");
async function getAdminProfile(_req, res) {
    await (0, db_js_1.connectToDatabase)();
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const [profile, socialLinks] = await Promise.all([
        index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean(),
        index_js_1.SocialLinkModel.find({}).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        profile: {
            ...profile,
            _id: String(profile?._id || ""),
            socialLinks: socialLinks.map((s) => ({ ...s, _id: String(s._id) })),
        },
    });
}
async function updateAdminProfile(req, res) {
    const parsed = profile_js_1.profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, db_js_1.connectToDatabase)();
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const { socialLinks, ...profileFields } = parsed.data;
    await index_js_1.ProfileModel.updateOne({ singletonKey: "primary" }, { $set: profileFields }, { upsert: true });
    if (Array.isArray(socialLinks)) {
        await index_js_1.SocialLinkModel.deleteMany({});
        if (socialLinks.length > 0) {
            await index_js_1.SocialLinkModel.insertMany(socialLinks.map((link, index) => ({
                platform: link.platform.toLowerCase(),
                label: link.label,
                url: link.url,
                icon: link.icon,
                displayOrder: link.displayOrder ?? index + 1,
                isVisible: link.isVisible,
            })));
        }
    }
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "UPDATE",
        entityType: "Profile",
        summary: `Updated public profile & social links (${profileFields.brandName})`,
    });
    const fresh = await (0, bootstrap_service_js_1.getPublicBootstrapData)();
    return (0, apiResponse_js_1.sendSuccess)(res, { profile: fresh.profile });
}
async function getAdminSettings(_req, res) {
    await (0, db_js_1.connectToDatabase)();
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const [themeDoc, seoDoc, integrationDoc] = await Promise.all([
        index_js_1.ThemeSettingsModel.findOne({ singletonKey: "primary" }).lean(),
        index_js_1.SEOSettingsModel.findOne({ singletonKey: "primary" }).lean(),
        index_js_1.IntegrationSettingsModel.findOne({ singletonKey: "primary" }).lean(),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        theme: (0, bootstrap_service_js_1.serializeThemeSettings)(themeDoc),
        seo: seoDoc,
        integrations: integrationDoc,
        envCapabilities: {
            aiProviderConfigured: (0, bootstrap_service_js_1.isAiProviderConfigured)(),
            instagramConfigured: (0, bootstrap_service_js_1.isInstagramProviderConfigured)(),
            cloudinaryConfigured: (0, cloudinary_service_js_1.isCloudinaryConfigured)(),
            emailConfigured: (0, newsletter_service_js_1.isEmailProviderConfigured)(),
            publicSiteUrl: env_js_1.env.PUBLIC_SITE_URL,
        },
    });
}
async function updateAdminSettings(req, res) {
    const section = typeof req.body?.section === "string" ? req.body.section : "";
    await (0, db_js_1.connectToDatabase)();
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    if (section === "theme_reset") {
        await index_js_1.ThemeSettingsModel.updateOne({ singletonKey: "primary" }, {
            $set: {
                ...site_js_1.DEFAULT_THEME,
                sectionVisibility: new Map(Object.entries(site_js_1.DEFAULT_THEME.sectionVisibility)),
            },
        }, { upsert: true });
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "RESET",
            entityType: "ThemeSettings",
            summary: "Reset theme settings to default white & orange design",
        });
        return (0, apiResponse_js_1.sendSuccess)(res, { theme: site_js_1.DEFAULT_THEME });
    }
    if (section === "theme") {
        const parsed = settings_js_1.themeSettingsSchema.safeParse(req.body.data);
        if (!parsed.success) {
            return (0, apiResponse_js_1.sendError)(res, "Invalid theme settings", 400, parsed.error.flatten());
        }
        await index_js_1.ThemeSettingsModel.updateOne({ singletonKey: "primary" }, {
            $set: {
                ...parsed.data,
                sectionVisibility: new Map(Object.entries(parsed.data.sectionVisibility)),
            },
        }, { upsert: true });
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE",
            entityType: "ThemeSettings",
            summary: "Updated theme customization settings",
        });
        return (0, apiResponse_js_1.sendSuccess)(res, { theme: parsed.data });
    }
    if (section === "seo") {
        const parsed = settings_js_1.seoSettingsSchema.safeParse(req.body.data);
        if (!parsed.success) {
            return (0, apiResponse_js_1.sendError)(res, "Invalid SEO settings", 400, parsed.error.flatten());
        }
        await index_js_1.SEOSettingsModel.updateOne({ singletonKey: "primary" }, { $set: parsed.data }, { upsert: true });
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE",
            entityType: "SEOSettings",
            summary: "Updated global SEO settings",
        });
        return (0, apiResponse_js_1.sendSuccess)(res, { seo: parsed.data });
    }
    if (section === "integrations") {
        const parsed = settings_js_1.integrationSettingsSchema.safeParse(req.body.data);
        if (!parsed.success) {
            return (0, apiResponse_js_1.sendError)(res, "Invalid integration settings", 400, parsed.error.flatten());
        }
        await index_js_1.IntegrationSettingsModel.updateOne({ singletonKey: "primary" }, { $set: parsed.data }, { upsert: true });
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE",
            entityType: "IntegrationSettings",
            summary: "Updated AI, Instagram automation, and monetization toggles",
        });
        return (0, apiResponse_js_1.sendSuccess)(res, { integrations: parsed.data });
    }
    return (0, apiResponse_js_1.sendError)(res, "Unsupported settings section.", 400);
}
async function getAdminAccount(req, res) {
    await (0, db_js_1.connectToDatabase)();
    const [adminDoc, logs] = await Promise.all([
        index_js_1.AdminModel.findById(req.actor.id)
            .select("_id email name role lastLoginAt createdAt")
            .lean(),
        index_js_1.ActivityLogModel.find({}).sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        account: adminDoc
            ? {
                _id: String(adminDoc._id),
                email: adminDoc.email,
                name: adminDoc.name,
                role: adminDoc.role,
                lastLoginAt: adminDoc.lastLoginAt
                    ? new Date(adminDoc.lastLoginAt).toISOString()
                    : null,
            }
            : null,
        activityLogs: logs.map((l) => ({
            _id: String(l._id),
            adminEmail: l.adminEmail,
            action: l.action,
            entityType: l.entityType,
            summary: l.summary,
            createdAt: l.createdAt.toISOString(),
        })),
    });
}
async function updateAdminAccount(req, res) {
    const parsed = settings_js_1.adminAccountUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, parsed.error.issues[0]?.message || "Invalid account update", 400, parsed.error.flatten());
    }
    await (0, db_js_1.connectToDatabase)();
    const adminDoc = await index_js_1.AdminModel.findById(req.actor.id);
    if (!adminDoc)
        return (0, apiResponse_js_1.sendError)(res, "Admin account not found", 404);
    if (parsed.data.name)
        adminDoc.name = parsed.data.name;
    if (parsed.data.newPassword) {
        const validCurrent = await bcryptjs_1.default.compare(parsed.data.currentPassword || "", adminDoc.passwordHash);
        if (!validCurrent) {
            return (0, apiResponse_js_1.sendError)(res, "Current password is incorrect.", 403);
        }
        adminDoc.passwordHash = await bcryptjs_1.default.hash(parsed.data.newPassword, 12);
    }
    await adminDoc.save();
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "UPDATE",
        entityType: "Admin",
        entityId: req.actor.id,
        summary: parsed.data.newPassword
            ? "Updated admin profile and rotated password"
            : "Updated admin display name",
    });
    return (0, apiResponse_js_1.sendSuccess)(res, {
        updated: true,
        name: adminDoc.name,
        email: adminDoc.email,
    });
}
async function getAdminAnalytics(req, res) {
    const days = (0, apiResponse_js_1.parsePositiveInt)(req.query.days, 30, 365);
    const format = typeof req.query.format === "string" ? req.query.format : undefined;
    const summary = await (0, analytics_service_js_1.getAnalyticsSummary)(days);
    if (format === "csv") {
        const lines = [
            ["Date (IST)", "Page Views", "Resource Views", "Resource Clicks"].join(","),
            ...summary.dailySeries.map((row) => [
                (0, apiResponse_js_1.escapeCsvCell)(row.date),
                (0, apiResponse_js_1.escapeCsvCell)(row.pageViews),
                (0, apiResponse_js_1.escapeCsvCell)(row.resourceViews),
                (0, apiResponse_js_1.escapeCsvCell)(row.resourceClicks),
            ].join(",")),
            "",
            ["Top Resource", "Type", "Clicks", "Views"].join(","),
            ...summary.topResources.map((r) => [
                (0, apiResponse_js_1.escapeCsvCell)(r.title),
                (0, apiResponse_js_1.escapeCsvCell)(r.resourceType),
                (0, apiResponse_js_1.escapeCsvCell)(r.clicks),
                (0, apiResponse_js_1.escapeCsvCell)(r.views),
            ].join(",")),
        ];
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="shubham-upgrade-analytics-${days}d.csv"`);
        return res.status(200).send(lines.join("\n"));
    }
    return (0, apiResponse_js_1.sendSuccess)(res, summary);
}
async function listAdminSubscribers(req, res) {
    await (0, db_js_1.connectToDatabase)();
    const status = typeof req.query.status === "string" ? req.query.status : "all";
    const format = typeof req.query.format === "string" ? req.query.format : undefined;
    const page = (0, apiResponse_js_1.parsePositiveInt)(req.query.page, 1, 500);
    const limit = (0, apiResponse_js_1.parsePositiveInt)(req.query.limit, 30, 100);
    const filter = {};
    if (status === "active" || status === "unsubscribed")
        filter.status = status;
    if (format === "csv") {
        const all = await index_js_1.NewsletterSubscriberModel.find(filter).sort({ subscribedAt: -1 }).lean();
        const rows = [
            ["Email", "Status", "Source", "Subscribed At (IST)"].join(","),
            ...all.map((s) => [
                (0, apiResponse_js_1.escapeCsvCell)(s.email),
                (0, apiResponse_js_1.escapeCsvCell)(s.status),
                (0, apiResponse_js_1.escapeCsvCell)(s.source),
                (0, apiResponse_js_1.escapeCsvCell)((0, timezone_js_1.formatDateTimeIST)(s.subscribedAt)),
            ].join(",")),
        ];
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", 'attachment; filename="newsletter-subscribers.csv"');
        return res.status(200).send(rows.join("\n"));
    }
    const [items, total, activeCount] = await Promise.all([
        index_js_1.NewsletterSubscriberModel.find(filter)
            .sort({ subscribedAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        index_js_1.NewsletterSubscriberModel.countDocuments(filter),
        index_js_1.NewsletterSubscriberModel.countDocuments({ status: "active" }),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        items: items.map((s) => ({
            _id: String(s._id),
            email: s.email,
            status: s.status,
            source: s.source,
            subscribedAt: s.subscribedAt.toISOString(),
        })),
        total,
        activeCount,
        page,
        totalPages: Math.ceil(total / limit),
    });
}
async function deleteAdminSubscriber(req, res) {
    const id = typeof req.query.id === "string" ? req.query.id : "";
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid subscriber ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const deleted = await index_js_1.NewsletterSubscriberModel.findByIdAndDelete(id).lean();
    if (!deleted)
        return (0, apiResponse_js_1.sendError)(res, "Subscriber not found", 404);
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "DELETE",
        entityType: "NewsletterSubscriber",
        entityId: id,
        summary: `Removed subscriber ${deleted.email}`,
    });
    return (0, apiResponse_js_1.sendSuccess)(res, { deleted: true });
}
async function listAdminRequests(req, res) {
    await (0, db_js_1.connectToDatabase)();
    const status = typeof req.query.status === "string" ? req.query.status : "all";
    const requestType = typeof req.query.requestType === "string" ? req.query.requestType : "all";
    const page = (0, apiResponse_js_1.parsePositiveInt)(req.query.page, 1, 500);
    const limit = (0, apiResponse_js_1.parsePositiveInt)(req.query.limit, 25, 100);
    const filter = {};
    if (status !== "all")
        filter.status = status;
    if (requestType !== "all")
        filter.requestType = requestType;
    const [items, total, pendingCount] = await Promise.all([
        index_js_1.ResourceRequestModel.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        index_js_1.ResourceRequestModel.countDocuments(filter),
        index_js_1.ResourceRequestModel.countDocuments({ status: "pending" }),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        items: items.map((r) => ({
            ...r,
            _id: String(r._id),
            createdAt: r.createdAt.toISOString(),
        })),
        total,
        pendingCount,
        page,
        totalPages: Math.ceil(total / limit),
    });
}
async function updateAdminRequest(req, res) {
    const id = typeof req.body?.id === "string" ? req.body.id : "";
    const status = req.body?.status;
    const adminNotes = typeof req.body?.adminNotes === "string" ? req.body.adminNotes : undefined;
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid request ID", 400);
    }
    if (!["pending", "reviewed", "resolved", "spam"].includes(status)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid status", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const updated = await index_js_1.ResourceRequestModel.findByIdAndUpdate(id, {
        $set: {
            status,
            ...(adminNotes !== undefined ? { adminNotes } : {}),
        },
    }, { new: true }).lean();
    if (!updated)
        return (0, apiResponse_js_1.sendError)(res, "Request not found", 404);
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "UPDATE",
        entityType: "ResourceRequest",
        entityId: id,
        summary: `Marked resource request "${updated.title}" as ${status}`,
    });
    return (0, apiResponse_js_1.sendSuccess)(res, { updated: true, status: updated.status });
}
async function deleteAdminRequest(req, res) {
    const id = typeof req.query.id === "string" ? req.query.id : "";
    if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid request ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const deleted = await index_js_1.ResourceRequestModel.findByIdAndDelete(id).lean();
    if (!deleted)
        return (0, apiResponse_js_1.sendError)(res, "Request not found", 404);
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "DELETE",
        entityType: "ResourceRequest",
        entityId: id,
        summary: `Deleted resource request "${deleted.title}"`,
    });
    return (0, apiResponse_js_1.sendSuccess)(res, { deleted: true });
}
