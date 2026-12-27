"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_js_1 = require("../controllers/auth.controller.js");
const auth_js_1 = require("../middleware/auth.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const rateLimiter_js_1 = require("../middleware/rateLimiter.js");
const router = (0, express_1.Router)();
const authRateLimiter = (0, rateLimiter_js_1.createRateLimiter)({
    prefix: "auth",
    limit: 30,
    windowMs: 15 * 60 * 1000,
    message: "Too many authentication requests. Please wait before retrying.",
});
router.get("/session", auth_js_1.attachSession, (0, errorHandler_js_1.asyncHandler)(auth_controller_js_1.getSession));
router.post("/admin/login", authRateLimiter, (0, errorHandler_js_1.asyncHandler)(auth_controller_js_1.adminLogin));
router.post("/logout", (0, errorHandler_js_1.asyncHandler)(auth_controller_js_1.logout));
exports.default = router;
