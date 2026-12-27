"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializeCategory = serializeCategory;
exports.serializeResource = serializeResource;
exports.queryPublicResources = queryPublicResources;
exports.getTrendingResources = getTrendingResources;
exports.getPublicResourceBySlug = getPublicResourceBySlug;
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const security_js_1 = require("../utils/security.js");
const scheduler_service_js_1 = require("./scheduler.service.js");
const index_js_1 = require("../models/index.js");
function serializeCategory(doc) {
    return {
        _id: String(doc._id),
        name: String(doc.name || ""),
        slug: String(doc.slug || ""),
        description: doc.description ? String(doc.description) : "",
        icon: String(doc.icon || "Folder"),
        color: String(doc.color || "#FF6B00"),
        displayOrder: Number(doc.displayOrder ?? 0),
        isEnabled: Boolean(doc.isEnabled ?? true),
    };
}
function serializeResource(doc, categoryMap) {
    const rawCat = doc.categoryId;
    let categoryId = "";
    let category = null;
    if (rawCat && typeof rawCat === "object" && "_id" in rawCat) {
        const populated = rawCat;
        categoryId = String(populated._id);
        category = serializeCategory(populated);
    }
    else if (rawCat) {
        categoryId = String(rawCat);
        category = categoryMap?.get(categoryId) ?? null;
    }
    return {
        _id: String(doc._id),
        title: String(doc.title || ""),
        slug: String(doc.slug || ""),
        categoryId,
        category,
        resourceType: doc.resourceType,
        companyName: doc.companyName ? String(doc.companyName) : "",
        companyLogoUrl: doc.companyLogoUrl ? String(doc.companyLogoUrl) : "",
        thumbnailUrl: doc.thumbnailUrl ? String(doc.thumbnailUrl) : "",
        coverImageUrl: doc.coverImageUrl ? String(doc.coverImageUrl) : "",
        shortDescription: String(doc.shortDescription || ""),
        fullDescription: String(doc.fullDescription || ""),
        officialWebsiteUrl: doc.officialWebsiteUrl ? String(doc.officialWebsiteUrl) : "",
        applicationUrl: doc.applicationUrl ? String(doc.applicationUrl) : "",
        stipendOrSalary: doc.stipendOrSalary ? String(doc.stipendOrSalary) : "",
        isPaid: Boolean(doc.isPaid),
        pricingLabel: doc.pricingLabel ? String(doc.pricingLabel) : "",
        eligibility: doc.eligibility ? String(doc.eligibility) : "",
        experienceLevel: doc.experienceLevel || "all-levels",
        requiredSkills: Array.isArray(doc.requiredSkills)
            ? doc.requiredSkills.map(String)
            : [],
        duration: doc.duration ? String(doc.duration) : "",
        location: doc.location ? String(doc.location) : "",
        workMode: doc.workMode || "remote",
        selectionProcess: doc.selectionProcess ? String(doc.selectionProcess) : "",
        applicationProcess: doc.applicationProcess ? String(doc.applicationProcess) : "",
        applicationDeadline: doc.applicationDeadline
            ? new Date(doc.applicationDeadline).toISOString()
            : null,
        officialSourceUrl: doc.officialSourceUrl ? String(doc.officialSourceUrl) : "",
        lastVerifiedDate: doc.lastVerifiedDate
            ? new Date(doc.lastVerifiedDate).toISOString()
            : null,
        tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
        relatedReelId: doc.relatedReelId ? String(doc.relatedReelId) : null,
        isFeatured: Boolean(doc.isFeatured),
        isPinned: Boolean(doc.isPinned),
        isVerified: Boolean(doc.isVerified),
        isSponsored: Boolean(doc.isSponsored),
        isAffiliate: Boolean(doc.isAffiliate),
        sponsorLabel: doc.sponsorLabel ? String(doc.sponsorLabel) : "",
        displayOrder: Number(doc.displayOrder ?? 0),
        status: doc.status || "draft",
        scheduledPublishAt: doc.scheduledPublishAt
            ? new Date(doc.scheduledPublishAt).toISOString()
            : null,
        publishedAt: doc.publishedAt
            ? new Date(doc.publishedAt).toISOString()
            : null,
        expiresAt: doc.expiresAt
            ? new Date(doc.expiresAt).toISOString()
            : null,
        viewsCount: Number(doc.viewsCount ?? 0),
        clicksCount: Number(doc.clicksCount ?? 0),
        seoTitle: doc.seoTitle ? String(doc.seoTitle) : "",
        seoDescription: doc.seoDescription ? String(doc.seoDescription) : "",
        createdAt: doc.createdAt
            ? new Date(doc.createdAt).toISOString()
            : new Date().toISOString(),
        updatedAt: doc.updatedAt
            ? new Date(doc.updatedAt).toISOString()
            : new Date().toISOString(),
    };
}
async function queryPublicResources(options = {}) {
    await (0, db_js_1.connectToDatabase)();
    await (0, scheduler_service_js_1.syncScheduledAndExpiredResources)();
    const page = Math.max(1, options.page ?? 1);
    const limit = Math.min(50, Math.max(1, options.limit ?? 12));
    const skip = (page - 1) * limit;
    const filter = {
        status: options.includeExpired ? { $in: ["published", "expired"] } : "published",
    };
    if (options.category && options.category !== "all") {
        if (mongoose_1.default.Types.ObjectId.isValid(options.category)) {
            filter.categoryId = new mongoose_1.default.Types.ObjectId(options.category);
        }
        else {
            const cat = await index_js_1.CategoryModel.findOne({
                slug: options.category.toLowerCase(),
                isEnabled: true,
            })
                .select("_id")
                .lean();
            if (!cat) {
                return { items: [], total: 0, page, limit, totalPages: 0 };
            }
            filter.categoryId = cat._id;
        }
    }
    if (options.resourceType)
        filter.resourceType = options.resourceType;
    if (options.company)
        filter.companyName = { $regex: (0, security_js_1.escapeRegex)(options.company), $options: "i" };
    if (options.location)
        filter.location = { $regex: (0, security_js_1.escapeRegex)(options.location), $options: "i" };
    if (options.experienceLevel && options.experienceLevel !== "all") {
        filter.experienceLevel = options.experienceLevel;
    }
    if (options.workMode && options.workMode !== "all")
        filter.workMode = options.workMode;
    if (options.duration)
        filter.duration = { $regex: (0, security_js_1.escapeRegex)(options.duration), $options: "i" };
    if (options.paid === "paid")
        filter.isPaid = true;
    else if (options.paid === "free")
        filter.isPaid = false;
    if (options.featured)
        filter.isFeatured = true;
    if (options.verifiedOnly)
        filter.isVerified = true;
    if (options.deadlineWithinDays && options.deadlineWithinDays > 0) {
        const now = new Date();
        const until = new Date(now.getTime() + options.deadlineWithinDays * 86_400_000);
        filter.applicationDeadline = { $gte: now, $lte: until };
    }
    if (options.q && options.q.trim()) {
        const regex = new RegExp((0, security_js_1.escapeRegex)(options.q.trim()), "i");
        filter.$or = [
            { title: regex },
            { shortDescription: regex },
            { companyName: regex },
            { tags: regex },
            { requiredSkills: regex },
            { eligibility: regex },
        ];
    }
    let sortClause = { isPinned: -1, publishedAt: -1, createdAt: -1 };
    if (options.sort === "popular") {
        sortClause = { clicksCount: -1, viewsCount: -1, publishedAt: -1 };
    }
    else if (options.sort === "deadline") {
        sortClause = { applicationDeadline: 1, publishedAt: -1 };
    }
    else if (options.sort === "featured") {
        sortClause = { isFeatured: -1, isPinned: -1, displayOrder: 1, publishedAt: -1 };
    }
    const [docs, total] = await Promise.all([
        index_js_1.ResourceModel.find(filter)
            .populate("categoryId")
            .sort(sortClause)
            .skip(skip)
            .limit(limit)
            .lean(),
        index_js_1.ResourceModel.countDocuments(filter),
    ]);
    return {
        items: docs.map((d) => serializeResource(d)),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
}
async function getTrendingResources(days = 14, limit = 6) {
    await (0, db_js_1.connectToDatabase)();
    await (0, scheduler_service_js_1.syncScheduledAndExpiredResources)();
    const since = new Date(Date.now() - days * 86_400_000);
    const recentClickAgg = await index_js_1.AnalyticsEventModel.aggregate([
        {
            $match: {
                eventType: "resource_click",
                resourceId: { $ne: null },
                occurredAt: { $gte: since },
            },
        },
        { $group: { _id: "$resourceId", recentClicks: { $sum: 1 } } },
        { $sort: { recentClicks: -1 } },
        { $limit: limit * 2 },
    ]);
    if (recentClickAgg.length > 0) {
        const ids = recentClickAgg.map((r) => r._id);
        const docs = await index_js_1.ResourceModel.find({
            _id: { $in: ids },
            status: "published",
        })
            .populate("categoryId")
            .lean();
        const docMap = new Map(docs.map((d) => [String(d._id), d]));
        const ordered = recentClickAgg
            .map((agg) => docMap.get(String(agg._id)))
            .filter((d) => Boolean(d))
            .slice(0, limit);
        if (ordered.length > 0) {
            return ordered.map((d) => serializeResource(d));
        }
    }
    const measuredDocs = await index_js_1.ResourceModel.find({
        status: "published",
        clicksCount: { $gt: 0 },
    })
        .populate("categoryId")
        .sort({ clicksCount: -1, viewsCount: -1 })
        .limit(limit)
        .lean();
    return measuredDocs.map((d) => serializeResource(d));
}
async function getPublicResourceBySlug(slug) {
    await (0, db_js_1.connectToDatabase)();
    await (0, scheduler_service_js_1.syncScheduledAndExpiredResources)();
    const doc = await index_js_1.ResourceModel.findOne({
        slug: slug.toLowerCase(),
        status: { $in: ["published", "expired"] },
    })
        .populate("categoryId")
        .lean();
    if (!doc)
        return null;
    const relatedDocs = await index_js_1.ResourceModel.find({
        _id: { $ne: doc._id },
        status: "published",
        $or: [{ categoryId: doc.categoryId }, { resourceType: doc.resourceType }],
    })
        .populate("categoryId")
        .sort({ isFeatured: -1, publishedAt: -1 })
        .limit(4)
        .lean();
    return {
        resource: serializeResource(doc),
        related: relatedDocs.map((d) => serializeResource(d)),
    };
}
