"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializeProfile = serializeProfile;
exports.serializeLink = serializeLink;
exports.serializeSocialLink = serializeSocialLink;
exports.serializeAppearance = serializeAppearance;
exports.ensureDefaultSiteData = ensureDefaultSiteData;
exports.getPublicLandingBundle = getPublicLandingBundle;
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const site_js_1 = require("../constants/site.js");
const index_js_1 = require("../models/index.js");
let initialized = false;
let pendingInit = null;
function normalizeAsset(asset, legacyUrl) {
    if (asset && typeof asset.url === "string" && asset.url.trim()) {
        return {
            url: asset.url.trim(),
            publicId: typeof asset.publicId === "string" ? asset.publicId.trim() : "",
        };
    }
    if (typeof legacyUrl === "string" && legacyUrl.trim()) {
        return { url: legacyUrl.trim(), publicId: "" };
    }
    return { url: "", publicId: "" };
}
function serializeProfile(doc) {
    const raw = (doc || {});
    return {
        name: raw.name || raw.brandName || site_js_1.DEFAULT_PROFILE.name,
        username: raw.username || site_js_1.DEFAULT_PROFILE.username,
        bio: raw.bio ?? site_js_1.DEFAULT_PROFILE.bio,
        tagline: raw.tagline ?? site_js_1.DEFAULT_PROFILE.tagline,
        profileImage: normalizeAsset(raw.profileImage, raw.profileImageUrl),
        brandLogo: normalizeAsset(raw.brandLogo, raw.logoUrl),
        coverImage: normalizeAsset(raw.coverImage, raw.coverImageUrl),
        favicon: normalizeAsset(raw.favicon),
        contactEmail: raw.contactEmail || "",
        footerText: raw.footerText ?? site_js_1.DEFAULT_PROFILE.footerText,
        websiteTitle: raw.websiteTitle || site_js_1.DEFAULT_PROFILE.websiteTitle,
        websiteDescription: raw.websiteDescription || site_js_1.DEFAULT_PROFILE.websiteDescription,
        whatsappCommunityUrl: raw.whatsappCommunityUrl || raw.whatsappUrl || "",
    };
}
function serializeLink(doc) {
    const raw = doc;
    return {
        _id: String(raw._id),
        title: raw.title || "",
        url: raw.url || "",
        description: raw.description || "",
        thumbnail: normalizeAsset(raw.thumbnail),
        buttonLabel: raw.buttonLabel || "",
        isActive: raw.isActive ?? true,
        isFeatured: raw.isFeatured ?? false,
        isPinned: raw.isPinned ?? false,
        displayOrder: typeof raw.displayOrder === "number" ? raw.displayOrder : 0,
        createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : new Date().toISOString(),
    };
}
function serializeSocialLink(doc) {
    const raw = doc;
    const candidate = String(raw.platform || "website").toLowerCase();
    const platform = site_js_1.SOCIAL_PLATFORM_KEYS.includes(candidate) ? candidate : "website";
    return {
        _id: String(raw._id),
        platform,
        label: raw.label || site_js_1.SOCIAL_PLATFORM_META[platform].label,
        url: raw.url || "",
        icon: raw.icon || site_js_1.SOCIAL_PLATFORM_META[platform].icon,
        customImage: normalizeAsset(raw.customImage),
        isActive: raw.isActive ?? raw.isVisible ?? true,
        displayOrder: typeof raw.displayOrder === "number" ? raw.displayOrder : 0,
        createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : new Date().toISOString(),
    };
}
function serializeAppearance(doc) {
    const raw = (doc || {});
    return {
        pageBackgroundColor: raw.pageBackgroundColor || site_js_1.DEFAULT_APPEARANCE.pageBackgroundColor,
        backgroundImage: normalizeAsset(raw.backgroundImage),
        primaryAccentColor: raw.primaryAccentColor || site_js_1.DEFAULT_APPEARANCE.primaryAccentColor,
        secondaryAccentColor: raw.secondaryAccentColor || site_js_1.DEFAULT_APPEARANCE.secondaryAccentColor,
        textColor: raw.textColor || site_js_1.DEFAULT_APPEARANCE.textColor,
        mutedTextColor: raw.mutedTextColor || site_js_1.DEFAULT_APPEARANCE.mutedTextColor,
        cardBackgroundColor: raw.cardBackgroundColor || site_js_1.DEFAULT_APPEARANCE.cardBackgroundColor,
        buttonColor: raw.buttonColor || site_js_1.DEFAULT_APPEARANCE.buttonColor,
        buttonTextColor: raw.buttonTextColor || site_js_1.DEFAULT_APPEARANCE.buttonTextColor,
        fontFamily: raw.fontFamily || site_js_1.DEFAULT_APPEARANCE.fontFamily,
        cardBorderRadius: raw.cardBorderRadius || site_js_1.DEFAULT_APPEARANCE.cardBorderRadius,
        profileImageSize: raw.profileImageSize || site_js_1.DEFAULT_APPEARANCE.profileImageSize,
        showCoverBanner: raw.showCoverBanner ?? site_js_1.DEFAULT_APPEARANCE.showCoverBanner,
        showSocialIcons: raw.showSocialIcons ?? site_js_1.DEFAULT_APPEARANCE.showSocialIcons,
        showFooter: raw.showFooter ?? site_js_1.DEFAULT_APPEARANCE.showFooter,
        linkLayout: raw.linkLayout || site_js_1.DEFAULT_APPEARANCE.linkLayout,
    };
}
async function migrateHistoricalDataIfNeeded() {
    const db = mongoose_1.default.connection.db;
    if (!db)
        return;
    // 1. Migrate legacy SEO + Profile fields non-destructively into Profile
    const profileDoc = await index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean();
    if (profileDoc) {
        const legacySeo = await db
            .collection("seosettings")
            .findOne({ singletonKey: "primary" })
            .catch(() => null);
        const patch = {};
        if (!profileDoc.name && profileDoc.brandName)
            patch.name = profileDoc.brandName;
        if (!profileDoc.profileImage?.url && profileDoc.profileImageUrl) {
            patch.profileImage = { url: profileDoc.profileImageUrl, publicId: "" };
        }
        if (!profileDoc.brandLogo?.url && profileDoc.logoUrl) {
            patch.brandLogo = { url: profileDoc.logoUrl, publicId: "" };
        }
        if (!profileDoc.coverImage?.url && profileDoc.coverImageUrl) {
            patch.coverImage = { url: profileDoc.coverImageUrl, publicId: "" };
        }
        if (!profileDoc.whatsappCommunityUrl && profileDoc.whatsappUrl) {
            patch.whatsappCommunityUrl = profileDoc.whatsappUrl;
        }
        if (!profileDoc.websiteTitle && legacySeo?.siteTitle) {
            patch.websiteTitle = legacySeo.siteTitle;
        }
        if (!profileDoc.websiteDescription && legacySeo?.siteDescription) {
            patch.websiteDescription = legacySeo.siteDescription;
        }
        if (Object.keys(patch).length > 0) {
            await index_js_1.ProfileModel.updateOne({ singletonKey: "primary" }, { $set: patch });
        }
    }
    // 2. Migrate compatible ThemeSettings if Appearance doc does not exist yet
    const existingAppearance = await index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean();
    if (!existingAppearance) {
        const legacyTheme = await db
            .collection("themesettings")
            .findOne({ singletonKey: "primary" })
            .catch(() => null);
        await index_js_1.AppearanceModel.create({
            singletonKey: "primary",
            pageBackgroundColor: typeof legacyTheme?.backgroundColor === "string"
                ? legacyTheme.backgroundColor
                : site_js_1.DEFAULT_APPEARANCE.pageBackgroundColor,
            primaryAccentColor: typeof legacyTheme?.primaryColor === "string"
                ? legacyTheme.primaryColor
                : site_js_1.DEFAULT_APPEARANCE.primaryAccentColor,
            secondaryAccentColor: typeof legacyTheme?.secondaryAccentColor === "string"
                ? legacyTheme.secondaryAccentColor
                : site_js_1.DEFAULT_APPEARANCE.secondaryAccentColor,
            textColor: typeof legacyTheme?.headingColor === "string"
                ? legacyTheme.headingColor
                : site_js_1.DEFAULT_APPEARANCE.textColor,
            mutedTextColor: typeof legacyTheme?.textColor === "string"
                ? legacyTheme.textColor
                : site_js_1.DEFAULT_APPEARANCE.mutedTextColor,
            buttonColor: typeof legacyTheme?.primaryColor === "string"
                ? legacyTheme.primaryColor
                : site_js_1.DEFAULT_APPEARANCE.buttonColor,
            fontFamily: legacyTheme?.fontBody === "Inter" ? "Inter" : site_js_1.DEFAULT_APPEARANCE.fontFamily,
        });
    }
    // 3. Migrate compatible legacy resources into Links only if Link collection is empty
    const existingLinksCount = await index_js_1.LinkModel.countDocuments();
    if (existingLinksCount === 0) {
        const legacyResources = await db
            .collection("resources")
            .find({ status: { $ne: "archived" } })
            .sort({ isPinned: -1, displayOrder: 1, createdAt: -1 })
            .limit(200)
            .toArray()
            .catch(() => []);
        const migratedLinks = legacyResources
            .map((item, idx) => {
            const destination = String(item.applicationUrl || item.officialWebsiteUrl || item.officialSourceUrl || "").trim();
            if (!/^https?:\/\//i.test(destination))
                return null;
            const thumbUrl = String(item.thumbnailUrl || item.companyLogoUrl || "").trim();
            return {
                title: String(item.title || "Untitled Link").slice(0, 180),
                url: destination.slice(0, 2048),
                description: String(item.shortDescription || "").slice(0, 400),
                thumbnail: { url: /^https?:\/\//i.test(thumbUrl) ? thumbUrl : "", publicId: "" },
                buttonLabel: "",
                isActive: item.status === "published",
                isFeatured: Boolean(item.isFeatured),
                isPinned: Boolean(item.isPinned),
                displayOrder: typeof item.displayOrder === "number" ? item.displayOrder : idx,
            };
        })
            .filter((x) => Boolean(x));
        if (migratedLinks.length > 0) {
            await index_js_1.LinkModel.insertMany(migratedLinks);
        }
    }
    // 4. Normalize legacy social links field `isVisible` -> `isActive` non-destructively
    await index_js_1.SocialLinkModel.updateMany({ isActive: { $exists: false }, isVisible: { $exists: true } }, [{ $set: { isActive: "$isVisible" } }]).catch(() => undefined);
}
async function ensureDefaultSiteData(force = false) {
    if (initialized && !force)
        return;
    if (pendingInit && !force)
        return pendingInit;
    pendingInit = (async () => {
        try {
            await (0, db_js_1.connectToDatabase)();
            await index_js_1.ProfileModel.updateOne({ singletonKey: "primary" }, { $setOnInsert: { singletonKey: "primary", ...site_js_1.DEFAULT_PROFILE } }, { upsert: true });
            await migrateHistoricalDataIfNeeded();
            await index_js_1.AppearanceModel.updateOne({ singletonKey: "primary" }, { $setOnInsert: { singletonKey: "primary", ...site_js_1.DEFAULT_APPEARANCE } }, { upsert: true });
            initialized = true;
        }
        finally {
            pendingInit = null;
        }
    })();
    return pendingInit;
}
async function getPublicLandingBundle() {
    await ensureDefaultSiteData();
    const [profileDoc, appearanceDoc, linkDocs, socialDocs] = await Promise.all([
        index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean(),
        index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean(),
        index_js_1.LinkModel.find({ isActive: true })
            .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
            .lean(),
        index_js_1.SocialLinkModel.find({ isActive: true })
            .sort({ displayOrder: 1, createdAt: 1 })
            .lean(),
    ]);
    return {
        profile: serializeProfile(profileDoc),
        links: linkDocs.map(serializeLink),
        socialLinks: socialDocs.map(serializeSocialLink),
        appearance: serializeAppearance(appearanceDoc),
    };
}
