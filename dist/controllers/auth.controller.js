"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminLogin = adminLogin;
exports.getSession = getSession;
exports.logout = logout;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
const auth_js_1 = require("../validators/auth.js");
const security_js_1 = require("../utils/security.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const auth_js_2 = require("../middleware/auth.js");
async function adminLogin(req, res) {
    const parsed = auth_js_1.adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, apiResponse_js_1.sendError)(res, "Email and password are required.", 400, parsed.error.flatten());
    }
    const { email, password } = parsed.data;
    const rate = (0, security_js_1.checkRateLimit)(`admin-login:${email}:${(0, security_js_1.getClientIp)(req)}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
        return (0, apiResponse_js_1.sendError)(res, "Too many login attempts. Please wait 15 minutes and try again.", 429);
    }
    await (0, db_js_1.connectToDatabase)();
    const admin = await index_js_1.AdminModel.findOne({ email });
    if (!admin || !admin.isActive) {
        return (0, apiResponse_js_1.sendError)(res, "Invalid administrator email or password.", 401);
    }
    if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
        return (0, apiResponse_js_1.sendError)(res, "Account temporarily locked due to repeated failed attempts. Try again later.", 423);
    }
    const valid = await bcryptjs_1.default.compare(password, admin.passwordHash);
    if (!valid) {
        const attempts = (admin.failedLoginAttempts || 0) + 1;
        const update = { failedLoginAttempts: attempts };
        if (attempts >= 5) {
            update.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
            update.failedLoginAttempts = 0;
        }
        await index_js_1.AdminModel.updateOne({ _id: admin._id }, { $set: update });
        return (0, apiResponse_js_1.sendError)(res, "Invalid administrator email or password.", 401);
    }
    await index_js_1.AdminModel.updateOne({ _id: admin._id }, {
        $set: {
            failedLoginAttempts: 0,
            lockUntil: null,
            lastLoginAt: new Date(),
        },
    });
    await index_js_1.ActivityLogModel.create({
        adminId: admin._id,
        adminEmail: admin.email,
        action: "LOGIN",
        entityType: "Admin",
        entityId: String(admin._id),
        summary: `Admin signed in (${admin.email})`,
    });
    const actor = {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        role: admin.role,
        accountType: "admin",
    };
    const token = (0, auth_js_2.signSessionToken)(actor);
    (0, auth_js_2.setSessionCookie)(res, token);
    return (0, apiResponse_js_1.sendSuccess)(res, { user: actor });
}
async function getSession(req, res) {
    return (0, apiResponse_js_1.sendSuccess)(res, {
        user: req.actor || null,
    });
}
async function logout(_req, res) {
    (0, auth_js_2.clearSessionCookie)(res);
    return (0, apiResponse_js_1.sendSuccess)(res, { loggedOut: true });
}
