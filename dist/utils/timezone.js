"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatDateIST = formatDateIST;
exports.formatDateTimeIST = formatDateTimeIST;
const site_js_1 = require("../constants/site.js");
function formatDateIST(dateInput, options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
}) {
    if (!dateInput)
        return "";
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (Number.isNaN(date.getTime()))
        return "";
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: site_js_1.BRAND.timezone,
        ...options,
    }).format(date);
}
function formatDateTimeIST(dateInput) {
    return formatDateIST(dateInput, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}
