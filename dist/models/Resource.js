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
exports.ResourceModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const site_js_1 = require("../constants/site.js");
const ResourceSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    categoryId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    resourceType: { type: String, enum: site_js_1.RESOURCE_TYPES, required: true, index: true },
    companyName: { type: String, trim: true, default: "" },
    companyLogoUrl: { type: String, trim: true, default: "" },
    thumbnailUrl: { type: String, trim: true, default: "" },
    coverImageUrl: { type: String, trim: true, default: "" },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true, trim: true },
    officialWebsiteUrl: { type: String, trim: true, default: "" },
    applicationUrl: { type: String, trim: true, default: "" },
    stipendOrSalary: { type: String, trim: true, default: "" },
    isPaid: { type: Boolean, default: false, index: true },
    pricingLabel: { type: String, trim: true, default: "" },
    eligibility: { type: String, trim: true, default: "" },
    experienceLevel: { type: String, enum: site_js_1.EXPERIENCE_LEVELS, default: "all-levels", index: true },
    requiredSkills: { type: [String], default: [] },
    duration: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "", index: true },
    workMode: { type: String, enum: site_js_1.WORK_MODES, default: "remote", index: true },
    selectionProcess: { type: String, trim: true, default: "" },
    applicationProcess: { type: String, trim: true, default: "" },
    applicationDeadline: { type: Date, default: null, index: true },
    officialSourceUrl: { type: String, trim: true, default: "" },
    lastVerifiedDate: { type: Date, default: null },
    tags: { type: [String], default: [], index: true },
    relatedReelId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Reel", default: null },
    isFeatured: { type: Boolean, default: false, index: true },
    isPinned: { type: Boolean, default: false, index: true },
    isVerified: { type: Boolean, default: false, index: true },
    isSponsored: { type: Boolean, default: false },
    isAffiliate: { type: Boolean, default: false },
    sponsorLabel: { type: String, trim: true, default: "" },
    displayOrder: { type: Number, default: 0, index: true },
    status: { type: String, enum: site_js_1.RESOURCE_STATUSES, default: "draft", index: true },
    scheduledPublishAt: { type: Date, default: null, index: true },
    publishedAt: { type: Date, default: null, index: true },
    expiresAt: { type: Date, default: null, index: true },
    viewsCount: { type: Number, default: 0, index: true },
    clicksCount: { type: Number, default: 0, index: true },
    seoTitle: { type: String, trim: true, default: "" },
    seoDescription: { type: String, trim: true, default: "" },
}, { timestamps: true });
ResourceSchema.index({ status: 1, publishedAt: -1 });
ResourceSchema.index({ status: 1, isFeatured: -1, isPinned: -1, displayOrder: 1 });
ResourceSchema.index({
    title: "text",
    shortDescription: "text",
    companyName: "text",
    tags: "text",
    requiredSkills: "text",
});
exports.ResourceModel = mongoose_1.default.models.Resource || mongoose_1.default.model("Resource", ResourceSchema);
