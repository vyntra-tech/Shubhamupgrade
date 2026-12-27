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
exports.AppearanceModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const site_js_1 = require("../constants/site.js");
const ImageAssetSchema = new mongoose_1.Schema({
    url: { type: String, trim: true, default: "" },
    publicId: { type: String, trim: true, default: "" },
}, { _id: false });
const AppearanceSchema = new mongoose_1.Schema({
    singletonKey: { type: String, default: "primary", unique: true },
    pageBackgroundColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.pageBackgroundColor,
    },
    backgroundImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    primaryAccentColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.primaryAccentColor,
    },
    secondaryAccentColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.secondaryAccentColor,
    },
    textColor: { type: String, trim: true, default: site_js_1.DEFAULT_APPEARANCE.textColor },
    mutedTextColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.mutedTextColor,
    },
    cardBackgroundColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.cardBackgroundColor,
    },
    buttonColor: { type: String, trim: true, default: site_js_1.DEFAULT_APPEARANCE.buttonColor },
    buttonTextColor: {
        type: String,
        trim: true,
        default: site_js_1.DEFAULT_APPEARANCE.buttonTextColor,
    },
    fontFamily: {
        type: String,
        enum: site_js_1.FONT_FAMILIES,
        default: site_js_1.DEFAULT_APPEARANCE.fontFamily,
    },
    cardBorderRadius: {
        type: String,
        enum: site_js_1.BORDER_RADII,
        default: site_js_1.DEFAULT_APPEARANCE.cardBorderRadius,
    },
    profileImageSize: {
        type: String,
        enum: site_js_1.PROFILE_IMAGE_SIZES,
        default: site_js_1.DEFAULT_APPEARANCE.profileImageSize,
    },
    showCoverBanner: { type: Boolean, default: site_js_1.DEFAULT_APPEARANCE.showCoverBanner },
    showSocialIcons: { type: Boolean, default: site_js_1.DEFAULT_APPEARANCE.showSocialIcons },
    showFooter: { type: Boolean, default: site_js_1.DEFAULT_APPEARANCE.showFooter },
    linkLayout: {
        type: String,
        enum: site_js_1.LINK_LAYOUTS,
        default: site_js_1.DEFAULT_APPEARANCE.linkLayout,
    },
}, { timestamps: true });
exports.AppearanceModel = mongoose_1.default.models.Appearance ||
    mongoose_1.default.model("Appearance", AppearanceSchema);
