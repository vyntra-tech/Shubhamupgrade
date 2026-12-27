"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthCheck = healthCheck;
exports.getLanding = getLanding;
exports.getProfile = getProfile;
exports.getLinks = getLinks;
exports.getSocialLinks = getSocialLinks;
exports.getAppearance = getAppearance;
exports.servePublicImage = servePublicImage;
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
const bootstrap_service_js_1 = require("../services/bootstrap.service.js");
const imageStorage_service_js_1 = require("../services/imageStorage.service.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
async function healthCheck(_req, res) {
    try {
        await (0, db_js_1.connectToDatabase)();
        return (0, apiResponse_js_1.sendSuccess)(res, {
            status: "ok",
            dbState: mongoose_1.default.connection.readyState === 1 ? "connected" : "disconnected",
            timestamp: new Date().toISOString(),
        });
    }
    catch (err) {
        return res.status(503).json({
            success: false,
            error: err instanceof Error ? err.message : "Database unavailable",
            data: {
                status: "degraded",
                dbState: "disconnected",
                timestamp: new Date().toISOString(),
            },
        });
    }
}
async function getLanding(_req, res) {
    const bundle = await (0, bootstrap_service_js_1.getPublicLandingBundle)();
    return (0, apiResponse_js_1.sendSuccess)(res, bundle);
}
async function getProfile(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const profile = await index_js_1.ProfileModel.findOne({ singletonKey: "primary" }).lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { profile: (0, bootstrap_service_js_1.serializeProfile)(profile) });
}
async function getLinks(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const links = await index_js_1.LinkModel.find({ isActive: true })
        .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
        .lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { items: links.map(bootstrap_service_js_1.serializeLink) });
}
async function getSocialLinks(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const socialLinks = await index_js_1.SocialLinkModel.find({ isActive: true })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { items: socialLinks.map(bootstrap_service_js_1.serializeSocialLink) });
}
async function getAppearance(_req, res) {
    await (0, bootstrap_service_js_1.ensureDefaultSiteData)();
    const appearance = await index_js_1.AppearanceModel.findOne({ singletonKey: "primary" }).lean();
    return (0, apiResponse_js_1.sendSuccess)(res, { appearance: (0, bootstrap_service_js_1.serializeAppearance)(appearance) });
}
async function servePublicImage(req, res) {
    const id = String(req.params.id || "").trim();
    if (!mongoose_1.default.isValidObjectId(id)) {
        return (0, apiResponse_js_1.sendError)(res, "Image not found.", 404);
    }
    const etag = `"${id}"`;
    if (req.headers["if-none-match"] === etag) {
        return res.status(304).end();
    }
    const asset = await (0, imageStorage_service_js_1.getPublicImageFromGridFS)(id);
    if (!asset) {
        return (0, apiResponse_js_1.sendError)(res, "Image not found.", 404);
    }
    res.setHeader("Content-Type", asset.mimeType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("ETag", etag);
    if (typeof asset.file.length === "number") {
        res.setHeader("Content-Length", String(asset.file.length));
    }
    asset.stream.on("error", () => {
        if (!res.headersSent) {
            res.status(404).json({ success: false, error: "Image stream unavailable." });
        }
        else {
            res.end();
        }
    });
    asset.stream.pipe(res);
}
