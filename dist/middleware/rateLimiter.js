"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRateLimiter = createRateLimiter;
const security_js_1 = require("../utils/security.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
function createRateLimiter(options) {
    return (req, res, next) => {
        const ip = (0, security_js_1.getClientIp)(req);
        const result = (0, security_js_1.checkRateLimit)(`${options.prefix}:${ip}`, options.limit, options.windowMs);
        res.setHeader("X-RateLimit-Remaining", String(result.remaining));
        if (!result.allowed) {
            (0, apiResponse_js_1.sendError)(res, options.message || "Too many requests. Please try again later.", 429);
            return;
        }
        next();
    };
}
