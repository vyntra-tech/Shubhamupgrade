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
exports.ProfileModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const site_js_1 = require("../constants/site.js");
const ImageAssetSchema = new mongoose_1.Schema({
    url: { type: String, trim: true, default: "" },
    publicId: { type: String, trim: true, default: "" },
}, { _id: false });
const ProfileSchema = new mongoose_1.Schema({
    singletonKey: { type: String, default: "primary", unique: true },
    name: { type: String, required: true, trim: true, default: site_js_1.DEFAULT_PROFILE.name },
    username: { type: String, required: true, trim: true, default: site_js_1.DEFAULT_PROFILE.username },
    bio: { type: String, trim: true, default: site_js_1.DEFAULT_PROFILE.bio },
    tagline: { type: String, trim: true, default: site_js_1.DEFAULT_PROFILE.tagline },
    profileImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    brandLogo: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    coverImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    favicon: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    contactEmail: { type: String, trim: true, default: "" },
    footerText: { type: String, trim: true, default: site_js_1.DEFAULT_PROFILE.footerText },
    websiteTitle: { type: String, trim: true, default: site_js_1.DEFAULT_PROFILE.websiteTitle },
    websiteDescription: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_PROFILE.websiteDescription,
    },
    whatsappCommunityUrl: { type: String, trim: true, default: "" },
}, { timestamps: true, strict: false });
exports.ProfileModel = mongoose_1.default.models.Profile || mongoose_1.default.model("Profile", ProfileSchema);
