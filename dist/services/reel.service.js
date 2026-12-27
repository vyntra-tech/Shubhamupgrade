"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublishedReels = getPublishedReels;
exports.getPublishedReelBySlug = getPublishedReelBySlug;
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
const resource_service_js_1 = require("./resource.service.js");
async function getPublishedReels(limit = 20) {
    await (0, db_js_1.connectToDatabase)();
    const reels = await index_js_1.ReelModel.find({ isPublished: true })
        .sort({ isFeatured: -1, publishedAt: -1 })
        .limit(limit)
        .lean();
    if (reels.length === 0)
        return [];
    const reelIds = reels.map((r) => r._id);
    const [links, shortLinks] = await Promise.all([
        index_js_1.ReelResourceModel.find({ reelId: { $in: reelIds } })
            .sort({ displayOrder: 1 })
            .populate({
            path: "resourceId",
            populate: { path: "categoryId" },
        })
            .lean(),
        index_js_1.ShortLinkModel.find({ reelId: { $in: reelIds } }).lean(),
    ]);
    const shortMap = new Map(shortLinks.map((s) => [String(s.reelId), s.clicksCount]));
    return reels.map((reel) => {
        const attached = links
            .filter((l) => String(l.reelId) === String(reel._id))
            .map((l) => l.resourceId)
            .filter((res) => Boolean(res && (res.status === "published" || res.status === "expired")))
            .map((res) => (0, resource_service_js_1.serializeResource)(res));
        return {
            _id: String(reel._id),
            title: reel.title,
            slug: reel.slug,
            platform: reel.platform,
            reelUrl: reel.reelUrl,
            thumbnailUrl: reel.thumbnailUrl || "",
            description: reel.description,
            commentKeyword: reel.commentKeyword || "",
            dmTemplate: reel.dmTemplate || "",
            publishedAt: reel.publishedAt
                ? new Date(reel.publishedAt).toISOString()
                : new Date().toISOString(),
            isFeatured: reel.isFeatured,
            isPublished: reel.isPublished,
            resources: attached,
            shortLinkClicks: shortMap.get(String(reel._id)) ?? 0,
        };
    });
}
async function getPublishedReelBySlug(slug) {
    await (0, db_js_1.connectToDatabase)();
    const normalized = slug.toLowerCase();
    let reel = await index_js_1.ReelModel.findOne({ slug: normalized, isPublished: true }).lean();
    if (!reel) {
        const shortLink = await index_js_1.ShortLinkModel.findOne({
            slug: normalized,
            isActive: true,
        }).lean();
        if (shortLink?.reelId) {
            reel = await index_js_1.ReelModel.findOne({ _id: shortLink.reelId, isPublished: true }).lean();
        }
    }
    if (!reel)
        return null;
    const [links, shortLink] = await Promise.all([
        index_js_1.ReelResourceModel.find({ reelId: reel._id })
            .sort({ displayOrder: 1 })
            .populate({
            path: "resourceId",
            populate: { path: "categoryId" },
        })
            .lean(),
        index_js_1.ShortLinkModel.findOne({ reelId: reel._id }).lean(),
    ]);
    const attached = links
        .map((l) => l.resourceId)
        .filter((res) => Boolean(res && (res.status === "published" || res.status === "expired")))
        .map((res) => (0, resource_service_js_1.serializeResource)(res));
    return {
        _id: String(reel._id),
        title: reel.title,
        slug: reel.slug,
        platform: reel.platform,
        reelUrl: reel.reelUrl,
        thumbnailUrl: reel.thumbnailUrl || "",
        description: reel.description,
        commentKeyword: reel.commentKeyword || "",
        dmTemplate: reel.dmTemplate || "",
        publishedAt: reel.publishedAt
            ? new Date(reel.publishedAt).toISOString()
            : new Date().toISOString(),
        isFeatured: reel.isFeatured,
        isPublished: reel.isPublished,
        resources: attached,
        shortLinkClicks: shortLink?.clicksCount ?? 0,
    };
}
