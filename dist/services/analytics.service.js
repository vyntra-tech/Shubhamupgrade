"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnalyticsSummary = getAnalyticsSummary;
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
async function getAnalyticsSummary(days = 30) {
    await (0, db_js_1.connectToDatabase)();
    const safeDays = Math.min(365, Math.max(1, days));
    const since = new Date(Date.now() - safeDays * 86_400_000);
    const [eventCounts, uniqueVisitorsArr, dailyAgg, topResourceAgg, topCategoryAgg, referrerAgg, utmAgg,] = await Promise.all([
        index_js_1.AnalyticsEventModel.aggregate([
            { $match: { occurredAt: { $gte: since } } },
            { $group: { _id: "$eventType", count: { $sum: 1 } } },
        ]),
        index_js_1.AnalyticsEventModel.distinct("visitorHash", { occurredAt: { $gte: since } }),
        index_js_1.AnalyticsEventModel.aggregate([
            { $match: { occurredAt: { $gte: since } } },
            {
                $group: {
                    _id: {
                        date: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$occurredAt",
                                timezone: "Asia/Kolkata",
                            },
                        },
                        eventType: "$eventType",
                    },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.date": 1 } },
        ]),
        index_js_1.AnalyticsEventModel.aggregate([
            {
                $match: {
                    occurredAt: { $gte: since },
                    resourceId: { $ne: null },
                    eventType: { $in: ["resource_click", "resource_view"] },
                },
            },
            {
                $group: {
                    _id: "$resourceId",
                    clicks: {
                        $sum: { $cond: [{ $eq: ["$eventType", "resource_click"] }, 1, 0] },
                    },
                    views: {
                        $sum: { $cond: [{ $eq: ["$eventType", "resource_view"] }, 1, 0] },
                    },
                },
            },
            { $sort: { clicks: -1, views: -1 } },
            { $limit: 10 },
        ]),
        index_js_1.AnalyticsEventModel.aggregate([
            {
                $match: {
                    occurredAt: { $gte: since },
                    categoryId: { $ne: null },
                },
            },
            { $group: { _id: "$categoryId", events: { $sum: 1 } } },
            { $sort: { events: -1 } },
            { $limit: 8 },
        ]),
        index_js_1.AnalyticsEventModel.aggregate([
            {
                $match: {
                    occurredAt: { $gte: since },
                    referrer: { $nin: ["", null] },
                },
            },
            { $group: { _id: "$referrer", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 8 },
        ]),
        index_js_1.AnalyticsEventModel.aggregate([
            {
                $match: {
                    occurredAt: { $gte: since },
                    utmCampaign: { $nin: ["", null] },
                },
            },
            {
                $group: {
                    _id: { campaign: "$utmCampaign", source: "$utmSource" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 8 },
        ]),
    ]);
    const countMap = new Map(eventCounts.map((e) => [e._id, e.count]));
    const dailyMap = new Map();
    for (const row of dailyAgg) {
        const date = row._id.date;
        const entry = dailyMap.get(date) || {
            date,
            pageViews: 0,
            resourceViews: 0,
            resourceClicks: 0,
        };
        if (row._id.eventType === "page_view")
            entry.pageViews += row.count;
        if (row._id.eventType === "resource_view")
            entry.resourceViews += row.count;
        if (row._id.eventType === "resource_click")
            entry.resourceClicks += row.count;
        dailyMap.set(date, entry);
    }
    const resourceIds = topResourceAgg.map((r) => r._id);
    const categoryIds = topCategoryAgg.map((c) => c._id);
    const [resources, categories] = await Promise.all([
        resourceIds.length
            ? index_js_1.ResourceModel.find({ _id: { $in: resourceIds } })
                .select("title slug resourceType")
                .lean()
            : Promise.resolve([]),
        categoryIds.length
            ? index_js_1.CategoryModel.find({ _id: { $in: categoryIds } }).select("name").lean()
            : Promise.resolve([]),
    ]);
    const resMap = new Map(resources.map((r) => [String(r._id), r]));
    const catMap = new Map(categories.map((c) => [String(c._id), c]));
    return {
        days: safeDays,
        totals: {
            pageViews: countMap.get("page_view") ?? 0,
            resourceViews: countMap.get("resource_view") ?? 0,
            resourceClicks: countMap.get("resource_click") ?? 0,
            uniqueVisitors: uniqueVisitorsArr.length,
            shortLinkClicks: countMap.get("short_link_click") ?? 0,
        },
        dailySeries: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
        topResources: topResourceAgg
            .map((r) => {
            const doc = resMap.get(String(r._id));
            if (!doc)
                return null;
            return {
                resourceId: String(r._id),
                title: doc.title,
                slug: doc.slug,
                resourceType: doc.resourceType,
                clicks: r.clicks,
                views: r.views,
            };
        })
            .filter((x) => Boolean(x)),
        popularCategories: topCategoryAgg
            .map((c) => {
            const doc = catMap.get(String(c._id));
            if (!doc)
                return null;
            return {
                categoryId: String(c._id),
                name: doc.name,
                events: c.events,
            };
        })
            .filter((x) => Boolean(x)),
        topReferrers: referrerAgg.map((r) => ({
            referrer: r._id,
            count: r.count,
        })),
        utmCampaigns: utmAgg.map((u) => ({
            campaign: u._id.campaign,
            source: u._id.source || "direct",
            count: u.count,
        })),
    };
}
