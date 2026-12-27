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
exports.AnalyticsEventModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const AnalyticsEventSchema = new mongoose_1.Schema({
    eventType: {
        type: String,
        enum: [
            "page_view",
            "resource_view",
            "resource_click",
            "search",
            "reel_view",
            "short_link_click",
        ],
        required: true,
        index: true,
    },
    path: { type: String, required: true, trim: true },
    resourceId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Resource", default: null, index: true },
    categoryId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    reelId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Reel", default: null, index: true },
    visitorHash: { type: String, required: true, index: true },
    referrer: { type: String, trim: true, default: "" },
    utmSource: { type: String, trim: true, default: "" },
    utmMedium: { type: String, trim: true, default: "" },
    utmCampaign: { type: String, trim: true, default: "" },
    deviceType: {
        type: String,
        enum: ["mobile", "tablet", "desktop", "unknown"],
        default: "unknown",
    },
    occurredAt: { type: Date, default: Date.now, index: true },
}, { timestamps: false });
AnalyticsEventSchema.index({ eventType: 1, occurredAt: -1 });
AnalyticsEventSchema.index({ resourceId: 1, eventType: 1, occurredAt: -1 });
exports.AnalyticsEventModel = mongoose_1.default.models.AnalyticsEvent ||
    mongoose_1.default.model("AnalyticsEvent", AnalyticsEventSchema);
