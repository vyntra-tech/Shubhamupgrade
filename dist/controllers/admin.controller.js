"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminDashboard = getAdminDashboard;
exports.listAdminLinks = listAdminLinks;
exports.createAdminLink = createAdminLink;
exports.reorderAdminLinks = reorderAdminLinks;
exports.updateAdminLink = updateAdminLink;
exports.duplicateAdminLink = duplicateAdminLink;
exports.deleteAdminLink = deleteAdminLink;
exports.getAdminProfile = getAdminProfile;
exports.updateAdminProfile = updateAdminProfile;
exports.listAdminSocialLinks = listAdminSocialLinks;
exports.createAdminSocialLink = createAdminSocialLink;
exports.reorderAdminSocialLinks = reorderAdminSocialLinks;
exports.updateAdminSocialLink = updateAdminSocialLink;
exports.deleteAdminSocialLink = deleteAdminSocialLink;
exports.getAdminAppearance = getAdminAppearance;
exports.updateAdminAppearance = updateAdminAppearance;
exports.resetAdminAppearance = resetAdminAppearance;
exports.getAdminAccount = getAdminAccount;
exports.updateAdminAccount = updateAdminAccount;
exports.uploadImage = uploadImage;
exports.deleteUploadedImage = deleteUploadedImage;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const site_js_1 = require("../constants/site.js");
const index_js_1 = require("../models/index.js");
const bootstrap_service_js_1 = require("../services/bootstrap.service.js");
const imageStorage_service_js_1 = require("../services/imageStorage.service.js");
const auth_js_1 = require("../middleware/auth.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const auth_js_2 = require("../validators/auth.js");
const appearance_js_1 = require("../validators/appearance.js");
const link_js_1 = require("../validators/link.js");
const profile_js_1 = require("../validators/profile.js");
const socialLink_js_1 = require("../validators/socialLink.js");
const VALID_UPLOAD_FOLDERS = new Set([
    "profiles",
    "logos",
    "thumbnails",
    "covers",
    "favicons",
    "social",
    "backgrounds",
    "general",
]);
function normalizeSocialUrl(platform, rawUrl) {
    const trimmed = rawUrl.trim();
    if (platform === "email" &&
        trimmed &&
        !trimmed.toLowerCase().startsWith("mailto:") &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return `mailto:${trimmed}`;
    }
    return trimmed;
}
async function getAdminDashboard(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const [totalLinks, activeLinks, hiddenLinks, pinnedLinks, featuredLinks, socialLinksCount, recentLinks, recentActivity,] = await Promise.all([
        index_js_1.LinkModel.countDocuments(),
        index_js_1.LinkModel.countDocuments({ isActive: true }),
        index_js_1.LinkModel.countDocuments({ isActive: false }),
        index_js_1.LinkModel.countDocuments({ isPinned: true }),
        index_js_1.LinkModel.countDocuments({ isFeatured: true }),
        index_js_1.SocialLinkModel.countDocuments({ isActive: true }),
        index_js_1.LinkModel.find().sort({ updatedAt: -1 }).limit(6).lean(),
        index_js_1.ActivityLogModel.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    return (0, apiResponse_js_1.sendSuccess)(res, {
        stats: {
            totalLinks,
            activeLinks,
            hiddenLinks,
            pinnedLinks,
            featuredLinks,
            socialLinksCount,
        },
        recentLinks: recentLinks.map(bootstrap_service_js_1.serializeLink),
        recentActivity: recentActivity.map((item) => ({
            _id: String(item._id),
            action: item.action,
            entityType: item.entityType,
            summary: item.summary,
            adminEmail: item.adminEmail,
            createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : "",
        })),
    });
}
// ---------- Links CRUD ----------
async function listAdminLinks(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const links = await index_js_1.LinkModel.find()
        .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
        .lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { items: links.map(bootstrap_service_js_1.serializeLink) });
}
async function createAdminLink(req, res) {
    const parsed = link_js_1.linkInputSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const count = await index_js_1.LinkModel.countDocuments();
    const data = parsed.data;
    const created = await index_js_1.LinkModel.create({
        title: data.title,
        url: data.url,
        description: data.description || "",
        thumbnail: data.thumbnail || { url: "", publicId: "" },
        buttonLabel: data.buttonLabel || "",
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        isPinned: data.isPinned ?? false,
        displayOrder: data.displayOrder ?? count,
    });
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "CREATE_LINK",
            entityType: "Link",
            entityId: String(created._id),
            summary: `Added link "${created.title}"`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { item: (0, bootstrap_service_js_1.serializeLink)(created) }, 201);
}
async function reorderAdminLinks(req, res) {
    const parsed = link_js_1.linkReorderSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid reorder payload", 400, parsed.error.flatten());
    }
    const validIds = parsed.data.orderedIds.filter((id) => mongoose_1.default.isValidObjectId(id));
    if (validIds.length !== parsed.data.orderedIds.length) {
        return (0, apiResponse_js_1.sendError)(res, "One or more link IDs are invalid.", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    await index_js_1.LinkModel.bulkWrite(validIds.map((id, index) => ({
        updateOne: {
            filter: { _id: id },
            update: { $set: { displayOrder: index } },
        },
    })));
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "REORDER_LINKS",
            entityType: "Link",
            summary: `Reordered ${validIds.length} links`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { reordered: true });
}
async function updateAdminLink(req, res) {
    const id = String(req.params.id || "");
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid link ID", 400);
    }
    const parsed = link_js_1.linkUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, db_js_1.connectToDatabase)();
    const existing = await index_js_1.LinkModel.findById(id).lean();
    if (!existing) {
        return (0, apiResponse_js_1.sendError)(res, "Link not found", 404);
    }
    const oldPublicId = existing.thumbnail?.publicId || "";
    const updated = await index_js_1.LinkModel.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
    if (!updated) {
        return (0, apiResponse_js_1.sendError)(res, "Link not found", 404);
    }
    const newPublicId = updated.thumbnail?.publicId || "";
    if (oldPublicId && oldPublicId !== newPublicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(oldPublicId, { model: "link", id }).catch(() => undefined);
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE_LINK",
            entityType: "Link",
            entityId: id,
            summary: `Updated link "${updated.title}"`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { item: (0, bootstrap_service_js_1.serializeLink)(updated) });
}
async function duplicateAdminLink(req, res) {
    const id = String(req.params.id || "");
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid link ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const source = await index_js_1.LinkModel.findById(id).lean();
    if (!source) {
        return (0, apiResponse_js_1.sendError)(res, "Link not found", 404);
    }
    const count = await index_js_1.LinkModel.countDocuments();
    const duplicated = await index_js_1.LinkModel.create({
        title: `${source.title} (Copy)`.slice(0, 180),
        url: source.url,
        description: source.description || "",
        thumbnail: source.thumbnail || { url: "", publicId: "" },
        buttonLabel: source.buttonLabel || "",
        isActive: false,
        isFeatured: source.isFeatured,
        isPinned: false,
        displayOrder: count,
    });
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "DUPLICATE_LINK",
            entityType: "Link",
            entityId: String(duplicated._id),
            summary: `Duplicated link "${source.title}"`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { item: (0, bootstrap_service_js_1.serializeLink)(duplicated) }, 201);
}
async function deleteAdminLink(req, res) {
    const id = String(req.params.id || "");
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid link ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const deleted = await index_js_1.LinkModel.findByIdAndDelete(id).lean();
    if (!deleted) {
        return (0, apiResponse_js_1.sendError)(res, "Link not found", 404);
    }
    if (deleted.thumbnail?.publicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(deleted.thumbnail.publicId, {
            model: "link",
            id,
        }).catch(() => undefined);
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "DELETE_LINK",
            entityType: "Link",
            entityId: id,
            summary: `Deleted link "${deleted.title}"`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { deletedId: id });
}
// ---------- Profile Settings ----------
async function getAdminProfile(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const profile = await index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { profile: (0, bootstrap_service_js_1.serializeProfile)(profile) });
}
async function updateAdminProfile(req, res) {
    const parsed = profile_js_1.profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const existing = await index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean();
    const data = parsed.data;
    const updated = await index_js_1.ProfileModel.findOneAndUpdate({ singletonKey: "primary" }, {
        $set: {
            name: data.name,
            username: data.username,
            bio: data.bio || "",
            tagline: data.tagline || "",
            profileImage: data.profileImage || { url: "", publicId: "" },
            brandLogo: data.brandLogo || { url: "", publicId: "" },
            coverImage: data.coverImage || { url: "", publicId: "" },
            favicon: data.favicon || { url: "", publicId: "" },
            contactEmail: data.contactEmail || "",
            footerText: data.footerText || "",
            websiteTitle: data.websiteTitle || "",
            websiteDescription: data.websiteDescription || "",
            whatsappCommunityUrl: data.whatsappCommunityUrl || "",
        },
    }, { upsert: true, new: true }).lean();
    // Safely prune replaced/removed GridFS images only if unused elsewhere
    const replacedIds = [
        [existing?.profileImage?.publicId, updated?.profileImage?.publicId],
        [existing?.brandLogo?.publicId, updated?.brandLogo?.publicId],
        [existing?.coverImage?.publicId, updated?.coverImage?.publicId],
        [existing?.favicon?.publicId, updated?.favicon?.publicId],
    ];
    for (const [oldId, newId] of replacedIds) {
        if (oldId && oldId !== newId) {
            await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(oldId).catch(() => undefined);
        }
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE_PROFILE",
            entityType: "Profile",
            summary: "Updated public profile and website metadata",
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { profile: (0, bootstrap_service_js_1.serializeProfile)(updated) });
}
// ---------- Social Links CRUD ----------
async function listAdminSocialLinks(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const items = await index_js_1.SocialLinkModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { items: items.map(bootstrap_service_js_1.serializeSocialLink) });
}
async function createAdminSocialLink(req, res) {
    const rawBody = { ...(req.body || {}) };
    if (rawBody.platform === "email" &&
        typeof rawBody.url === "string" &&
        rawBody.url.trim()) {
        rawBody.url = normalizeSocialUrl("email", rawBody.url);
    }
    const parsed = socialLink_js_1.socialLinkInputSchema.safeParse(rawBody);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const count = await index_js_1.SocialLinkModel.countDocuments();
    const data = parsed.data;
    const meta = site_js_1.SOCIAL_PLATFORM_META[data.platform];
    const created = await index_js_1.SocialLinkModel.create({
        platform: data.platform,
        label: data.label,
        url: normalizeSocialUrl(data.platform, data.url),
        icon: data.icon || meta.icon,
        customImage: data.customImage || { url: "", publicId: "" },
        isActive: data.isActive ?? true,
        displayOrder: data.displayOrder ?? count,
    });
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "CREATE_SOCIAL_LINK",
            entityType: "SocialLink",
            entityId: String(created._id),
            summary: `Added social link "${created.label}" (${created.platform})`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { item: (0, bootstrap_service_js_1.serializeSocialLink)(created) }, 201);
}
async function reorderAdminSocialLinks(req, res) {
    const parsed = socialLink_js_1.socialLinkReorderSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid reorder payload", 400, parsed.error.flatten());
    }
    const validIds = parsed.data.orderedIds.filter((id) => mongoose_1.default.isValidObjectId(id));
    if (validIds.length !== parsed.data.orderedIds.length) {
        return (0, apiResponse_js_1.sendError)(res, "One or more social link IDs are invalid.", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    await index_js_1.SocialLinkModel.bulkWrite(validIds.map((id, index) => ({
        updateOne: {
            filter: { _id: id },
            update: { $set: { displayOrder: index } },
        },
    })));
    return (0, apiResponse_js_1.sendSuccess)(res, { reordered: true });
}
async function updateAdminSocialLink(req, res) {
    const id = String(req.params.id || "");
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid social link ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const existing = await index_js_1.SocialLinkModel.findById(id).lean();
    if (!existing) {
        return (0, apiResponse_js_1.sendError)(res, "Social link not found", 404);
    }
    const rawBody = { ...(req.body || {}) };
    const effectivePlatform = (rawBody.platform || existing.platform);
    if (typeof rawBody.url === "string") {
        rawBody.url = normalizeSocialUrl(effectivePlatform, rawBody.url);
    }
    const parsed = socialLink_js_1.socialLinkUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    const updateFields = { ...parsed.data };
    if (parsed.data.platform && !parsed.data.icon) {
        updateFields.icon = site_js_1.SOCIAL_PLATFORM_META[parsed.data.platform].icon;
    }
    const oldPublicId = existing.customImage?.publicId || "";
    const updated = await index_js_1.SocialLinkModel.findByIdAndUpdate(id, { $set: updateFields }, { new: true }).lean();
    if (!updated) {
        return (0, apiResponse_js_1.sendError)(res, "Social link not found", 404);
    }
    const newPublicId = updated.customImage?.publicId || "";
    if (oldPublicId && oldPublicId !== newPublicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(oldPublicId, {
            model: "socialLink",
            id,
        }).catch(() => undefined);
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { item: (0, bootstrap_service_js_1.serializeSocialLink)(updated) });
}
async function deleteAdminSocialLink(req, res) {
    const id = String(req.params.id || "");
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid social link ID", 400);
    }
    await (0, db_js_1.connectToDatabase)();
    const deleted = await index_js_1.SocialLinkModel.findByIdAndDelete(id).lean();
    if (!deleted) {
        return (0, apiResponse_js_1.sendError)(res, "Social link not found", 404);
    }
    if (deleted.customImage?.publicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(deleted.customImage.publicId, {
            model: "socialLink",
            id,
        }).catch(() => undefined);
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "DELETE_SOCIAL_LINK",
            entityType: "SocialLink",
            entityId: id,
            summary: `Deleted social link "${deleted.label}"`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { deletedId: id });
}
// ---------- Appearance Settings ----------
async function getAdminAppearance(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const appearance = await index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { appearance: (0, bootstrap_service_js_1.serializeAppearance)(appearance) });
}
async function updateAdminAppearance(req, res) {
    const parsed = appearance_js_1.appearanceUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const existing = await index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean();
    const oldPublicId = existing?.backgroundImage?.publicId || "";
    const updated = await index_js_1.AppearanceModel.findOneAndUpdate({ singletonKey: "primary" }, {
        $set: {
            ...parsed.data,
            backgroundImage: parsed.data.backgroundImage || { url: "", publicId: "" },
        },
    }, { upsert: true, new: true }).lean();
    const newPublicId = updated?.backgroundImage?.publicId || "";
    if (oldPublicId && oldPublicId !== newPublicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(oldPublicId).catch(() => undefined);
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPDATE_APPEARANCE",
            entityType: "Appearance",
            summary: "Updated appearance and layout settings",
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { appearance: (0, bootstrap_service_js_1.serializeAppearance)(updated) });
}
async function resetAdminAppearance(req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const existing = await index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean();
    const oldPublicId = existing?.backgroundImage?.publicId || "";
    const resetDoc = await index_js_1.AppearanceModel.findOneAndUpdate({ singletonKey: "primary" }, { $set: site_js_1.DEFAULT_APPEARANCE }, { upsert: true, new: true }).lean();
    if (oldPublicId) {
        await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(oldPublicId).catch(() => undefined);
    }
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "RESET_APPEARANCE",
            entityType: "Appearance",
            summary: "Reset appearance to default Shubham Upgrade theme",
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, { appearance: (0, bootstrap_service_js_1.serializeAppearance)(resetDoc) });
}
// ---------- Account Settings ----------
async function getAdminAccount(req, res) {
    return (0, apiResponse_js_1.sendSuccess)(res, {
        account: req.actor
            ? {
                id: req.actor.id,
                name: req.actor.name,
                email: req.actor.email,
                role: req.actor.role,
            }
            : null,
    });
}
async function updateAdminAccount(req, res) {
    const parsed = auth_js_2.accountUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, parsed.error.flatten());
    }
    if (!req.actor) {
        return (0, apiResponse_js_1.sendError)(res, "Unauthorized", 401);
    }
    await (0, db_js_1.connectToDatabase)();
    const admin = await index_js_1.AdminModel.findById(req.actor.id);
    if (!admin) {
        return (0, apiResponse_js_1.sendError)(res, "Administrator account not found", 404);
    }
    const validPassword = await bcryptjs_1.default.compare(parsed.data.currentPassword, admin.passwordHash);
    if (!validPassword) {
        return (0, apiResponse_js_1.sendError)(res, "Current password is incorrect.", 401);
    }
    admin.name = parsed.data.name;
    admin.email = parsed.data.email;
    if (parsed.data.newPassword) {
        admin.passwordHash = await bcryptjs_1.default.hash(parsed.data.newPassword, 12);
    }
    await admin.save();
    await (0, auth_js_1.logAdminActivity)({
        admin: req.actor,
        action: "UPDATE_ACCOUNT",
        entityType: "Admin",
        entityId: String(admin._id),
        summary: `Updated administrator account (${admin.email})`,
    });
    return (0, apiResponse_js_1.sendSuccess)(res, {
        account: {
            id: String(admin._id),
            name: admin.name,
            email: admin.email,
            role: admin.role,
        },
    });
}
// ---------- MongoDB GridFS Image Uploads ----------
async function uploadImage(req, res) {
    const file = req.file;
    const rawFolder = typeof req.body?.folder === "string" ? req.body.folder : "general";
    const folder = VALID_UPLOAD_FOLDERS.has(rawFolder) ? rawFolder : "general";
    if (!file || !file.buffer) {
        return (0, apiResponse_js_1.sendError)(res, "Please select a JPEG, PNG, or WebP image file.", 400);
    }
    const validation = (0, imageStorage_service_js_1.validateImageUpload)({
        type: file.mimetype,
        size: file.size,
        buffer: file.buffer,
    });
    if (!validation.valid) {
        return (0, apiResponse_js_1.sendError)(res, validation.error || "Invalid image file", 400);
    }
    const result = await (0, imageStorage_service_js_1.uploadImageToGridFS)({
        buffer: file.buffer,
        filename: file.originalname,
        mimeType: file.mimetype,
        folder,
        uploadedBy: req.actor?.email || "",
    });
    if (req.actor) {
        await (0, auth_js_1.logAdminActivity)({
            admin: req.actor,
            action: "UPLOAD_IMAGE",
            entityType: "Media",
            entityId: result.fileId,
            summary: `Uploaded image to GridFS (${folder})`,
        });
    }
    return (0, apiResponse_js_1.sendSuccess)(res, result, 201);
}
async function deleteUploadedImage(req, res) {
    const fileId = typeof req.params.id === "string" && req.params.id.trim()
        ? req.params.id.trim()
        : typeof req.query.publicId === "string"
            ? req.query.publicId.trim()
            : typeof req.body?.publicId === "string"
                ? req.body.publicId.trim()
                : "";
    if (!fileId) {
        return (0, apiResponse_js_1.sendError)(res, "Image ID is required.", 400);
    }
    if (!mongoose_1.default.isValidObjectId(fileId)) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid image ID.", 400);
    }
    const result = await (0, imageStorage_service_js_1.deleteImageFromGridFSIfUnused)(fileId);
    return (0, apiResponse_js_1.sendSuccess)(res, result);
}
