"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = asyncHandler;
exports.notFoundHandler = notFoundHandler;
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
const apiResponse_js_1 = require("../utils/apiResponse.js");
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
function notFoundHandler(_req, res) {
    return (0, apiResponse_js_1.sendError)(res, "API endpoint not found.", 404);
}
function errorHandler(err, _req, res, _next) {
    if (err instanceof zod_1.ZodError) {
        return (0, apiResponse_js_1.sendError)(res, "Validation failed", 400, err.flatten());
    }
    if (err && typeof err === "object" && "code" in err && err.code === 11000) {
        return (0, apiResponse_js_1.sendError)(res, "A record with this unique identifier already exists.", 409);
    }
    if (err &&
        typeof err === "object" &&
        "name" in err &&
        err.name === "MulterError") {
        return (0, apiResponse_js_1.sendError)(res, err.message || "File upload error", 400);
    }
    if (err &&
        typeof err === "object" &&
        "name" in err &&
        (err.name === "MongooseServerSelectionError" ||
            (err.name === "MongoServerError" &&
                err.code === 8000))) {
        return (0, apiResponse_js_1.sendError)(res, "Database service unavailable. Please check database credentials and connectivity.", 503);
    }
    console.error("Unhandled Express error:", err);
    return (0, apiResponse_js_1.sendError)(res, "Internal server error.", 500);
}
