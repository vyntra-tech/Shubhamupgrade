"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncScheduledAndExpiredResources = syncScheduledAndExpiredResources;
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
let lastSyncMs = 0;
const SYNC_COOLDOWN_MS = 15_000;
async function syncScheduledAndExpiredResources(force = false, now = new Date()) {
    const currentMs = now.getTime();
    if (!force && currentMs - lastSyncMs < SYNC_COOLDOWN_MS) {
        return { publishedCount: 0, expiredCount: 0, skipped: true };
    }
    lastSyncMs = currentMs;
    await (0, db_js_1.connectToDatabase)();
    const publishRes = await index_js_1.ResourceModel.updateMany({
        status: "scheduled",
        scheduledPublishAt: { $ne: null, $lte: now },
    }, [
        {
            $set: {
                status: "published",
                publishedAt: { $ifNull: ["$publishedAt", now] },
            },
        },
    ]);
    const expireRes = await index_js_1.ResourceModel.updateMany({
        status: "published",
        $or: [
            { expiresAt: { $ne: null, $lte: now } },
            { applicationDeadline: { $ne: null, $lte: now } },
        ],
    }, {
        $set: { status: "expired" },
    });
    return {
        publishedCount: publishRes.modifiedCount ?? 0,
        expiredCount: expireRes.modifiedCount ?? 0,
        skipped: false,
    };
}
