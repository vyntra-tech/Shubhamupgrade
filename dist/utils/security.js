"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSafeExternalUrl = isSafeExternalUrl;
exports.isSafeSocialUrl = isSafeSocialUrl;
exports.isSafeImageUrl = isSafeImageUrl;
exports.escapeRegex = escapeRegex;
exports.sanitizeMongoInput = sanitizeMongoInput;
exports.createPrivacyVisitorHash = createPrivacyVisitorHash;
exports.getClientIp = getClientIp;
exports.checkRateLimit = checkRateLimit;
exports.resetRateLimitStore = resetRateLimitStore;
const node_crypto_1 = __importDefault(require("node:crypto"));
const env_js_1 = require("../config/env.js");
function isSafeExternalUrl(rawUrl) {
    if (!rawUrl)
        return false;
    const trimmed = rawUrl.trim();
    if (!trimmed)
        return false;
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return false;
        }
        return Boolean(parsed.hostname);
    }
    catch {
        return false;
    }
}
function isSafeSocialUrl(rawUrl) {
    if (!rawUrl)
        return false;
    const trimmed = rawUrl.trim();
    if (!trimmed)
        return false;
    if (trimmed.toLowerCase().startsWith("mailto:")) {
        const emailPart = trimmed.slice(7).trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailPart);
    }
    return isSafeExternalUrl(trimmed);
}
function isSafeImageUrl(rawUrl) {
    if (!rawUrl)
        return false;
    const trimmed = rawUrl.trim();
    if (!trimmed)
        return false;
    if (/^\/api\/images\/[a-f0-9]{24}$/i.test(trimmed)) {
        return true;
    }
    return isSafeExternalUrl(trimmed);
}
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function sanitizeMongoInput(input) {
    if (Array.isArray(input)) {
        return input.map(sanitizeMongoInput);
    }
    if (input && typeof input === "object" && !(input instanceof Date)) {
        const clean = {};
        for (const [key, val] of Object.entries(input)) {
            if (key.startsWith("$") || key.includes("."))
                continue;
            clean[key] = sanitizeMongoInput(val);
        }
        return clean;
    }
    return input;
}
function createPrivacyVisitorHash(ip, userAgent) {
    const dayKey = new Date().toISOString().slice(0, 10);
    return node_crypto_1.default
        .createHash("sha256")
        .update(`${dayKey}:${env_js_1.env.AUTH_SECRET}:${ip}:${userAgent}`)
        .digest("hex")
        .slice(0, 24);
}
function getClientIp(req) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded) {
        return forwarded.split(",")[0]?.trim() || "unknown";
    }
    return req.ip || req.socket.remoteAddress || "unknown";
}
const rateLimitStore = new Map();
function checkRateLimit(key, limit, windowMs) {
    const now = Date.now();
    if (rateLimitStore.size > 5000) {
        for (const [k, entry] of rateLimitStore.entries()) {
            if (entry.resetAt <= now) {
                rateLimitStore.delete(k);
            }
        }
    }
    const existing = rateLimitStore.get(key);
    if (!existing || existing.resetAt <= now) {
        const resetAt = now + windowMs;
        rateLimitStore.set(key, { count: 1, resetAt });
        return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
    }
    if (existing.count >= limit) {
        return { allowed: false, remaining: 0, resetAt: existing.resetAt };
    }
    existing.count += 1;
    return {
        allowed: true,
        remaining: Math.max(0, limit - existing.count),
        resetAt: existing.resetAt,
    };
}
function resetRateLimitStore() {
    rateLimitStore.clear();
}
