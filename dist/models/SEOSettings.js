"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEOSettingsModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const SEOSettingsSchema = new mongoose_1.Schema({
    singletonKey: { type: String, default: "primary", unique: true },
    siteName: { type: String, default: "Shubham Upgrade" },
    siteUrl: { type: String, default: "http://localhost:5173" },
    defaultTitle: {
        type: String,
        default: "Shubham Upgrade — Discover Opportunities. Learn Skills. Upgrade Your Future.",
    },
    titleTemplate: { type: String, default: "%s | Shubham Upgrade" },
    defaultDescription: {
        type: String,
        default: "Verified internships, tech jobs, free courses, certifications, hackathons, and AI tools curated by Shubham Upgrade.",
    },
    ogImageUrl: { type: String, default: "" },
    twitterHandle: { type: String, default: "@shubhamupgrade" },
    googleSiteVerification: { type: String, default: "" },
    keywords: {
        type: [String],
        default: [
            "Shubham Upgrade",
            "tech internships",
            "fresher jobs",
            "free coding courses",
            "AI tools directory",
            "certifications",
        ],
    },
    enableStructuredData: { type: Boolean, default: true },
}, { timestamps: true });
exports.SEOSettingsModel = mongoose_1.default.models.SEOSettings || mongoose_1.default.model("SEOSettings", SEOSettingsSchema);
