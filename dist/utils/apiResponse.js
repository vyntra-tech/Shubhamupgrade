"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugify = slugify;
exports.escapeCsvCell = escapeCsvCell;
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.parsePositiveInt = parsePositiveInt;
function slugify(input) {
    return input
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}
function escapeCsvCell(value) {
    const str = value === null || value === undefined ? "" : String(value);
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    if (/[",\n\r]/.test(safe)) {
        return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}
function sendSuccess(res, data, status = 200) {
    return res.status(status).json({ success: true, data });
}
function sendError(res, message, status = 400, details) {
    return res.status(status).json({
        success: false,
        error: message,
        ...(details ? { details } : {}),
    });
}
function parsePositiveInt(value, fallback, max = 100) {
    if (typeof value !== "string" && typeof value !== "number")
        return fallback;
    const n = Number.parseInt(String(value), 10);
    if (Number.isNaN(n) || n < 1)
        return fallback;
    return Math.min(n, max);
}
