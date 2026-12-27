"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_TTL_SECONDS = exports.SESSION_COOKIE_NAME = void 0;
exports.signSessionToken = signSessionToken;
exports.verifySessionToken = verifySessionToken;
exports.setSessionCookie = setSessionCookie;
exports.clearSessionCookie = clearSessionCookie;
exports.extractTokenFromRequest = extractTokenFromRequest;
exports.attachSession = attachSession;
exports.requireAdmin = requireAdmin;
exports.logAdminActivity = logAdminActivity;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../config/env.js");
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
exports.SESSION_COOKIE_NAME = env_js_1.env.NODE_ENV === "production" ? "__Secure-su_session" : "su_session";
exports.SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
function signSessionToken(actor) {
    return jsonwebtoken_1.default.sign(actor, env_js_1.env.AUTH_SECRET, {
        expiresIn: exports.SESSION_TTL_SECONDS,
        issuer: "shubham-upgrade-api",
    });
}
function verifySessionToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_js_1.env.AUTH_SECRET, {
            issuer: "shubham-upgrade-api",
        });
        if (!decoded?.id || !decoded?.accountType)
            return null;
        return decoded;
    }
    catch {
        return null;
    }
}
function setSessionCookie(res, token) {
    res.cookie(exports.SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: env_js_1.env.NODE_ENV === "production",
        path: "/",
        maxAge: exports.SESSION_TTL_SECONDS * 1000,
    });
}
function clearSessionCookie(res) {
    res.clearCookie(exports.SESSION_COOKIE_NAME, {
        httpOnly: true,
        sameSite: "lax",
        secure: env_js_1.env.NODE_ENV === "production",
        path: "/",
    });
}
function extractTokenFromRequest(req) {
    const cookieToken = req.cookies?.[exports.SESSION_COOKIE_NAME];
    if (typeof cookieToken === "string" && cookieToken) {
        return cookieToken;
    }
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        return authHeader.slice(7).trim();
    }
    return null;
}
function attachSession(req, _res, next) {
    const token = extractTokenFromRequest(req);
    if (token) {
        const actor = verifySessionToken(token);
        if (actor)
            req.actor = actor;
    }
    next();
}
async function requireAdmin(req, res, next) {
    try {
        const token = extractTokenFromRequest(req);
        const actor = token ? verifySessionToken(token) : null;
        if (!actor || actor.accountType !== "admin") {
            (0, apiResponse_js_1.sendError)(res, "Unauthorized. Admin session required.", 401);
            return;
        }
        if (actor.role !== "admin" && actor.role !== "super_admin") {
            (0, apiResponse_js_1.sendError)(res, "Forbidden. Insufficient administrator privileges.", 403);
            return;
        }
        await (0, db_js_1.connectToDatabase)();
        const admin = await index_js_1.AdminModel.findById(actor.id)
            .select("_id email name role isActive")
            .lean();
        if (!admin || !admin.isActive) {
            clearSessionCookie(res);
            (0, apiResponse_js_1.sendError)(res, "Unauthorized. Administrator account inactive.", 401);
            return;
        }
        req.actor = {
            id: String(admin._id),
            email: admin.email,
            name: admin.name,
            role: admin.role,
            accountType: "admin",
        };
        next();
    }
    catch (err) {
        next(err);
    }
}
async function logAdminActivity(params) {
    try {
        await (0, db_js_1.connectToDatabase)();
        await index_js_1.ActivityLogModel.create({
            adminId: params.admin.id,
            adminEmail: params.admin.email,
            action: params.action,
            entityType: params.entityType,
            entityId: params.entityId || "",
            summary: params.summary,
            metadata: params.metadata || {},
        });
    }
    catch (err) {
        console.error("Failed to record admin activity log:", err);
    }
}
