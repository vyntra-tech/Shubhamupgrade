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
exports.ThemeSettingsModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const site_js_1 = require("../constants/site.js");
const ThemeSettingsSchema = new mongoose_1.Schema({
    singletonKey: { type: String, default: "primary", unique: true },
    primaryColor: { type: String, default: site_js_1.DEFAULT_THEME.primaryColor },
    backgroundColor: { type: String, default: site_js_1.DEFAULT_THEME.backgroundColor },
    secondaryBackgroundColor: { type: String, default: site_js_1.DEFAULT_THEME.secondaryBackgroundColor },
    accentColor: { type: String, default: site_js_1.DEFAULT_THEME.accentColor },
    secondaryAccentColor: { type: String, default: site_js_1.DEFAULT_THEME.secondaryAccentColor },
    headingColor: { type: String, default: site_js_1.DEFAULT_THEME.headingColor },
    textColor: { type: String, default: site_js_1.DEFAULT_THEME.textColor },
    borderColor: { type: String, default: site_js_1.DEFAULT_THEME.borderColor },
    successColor: { type: String, default: site_js_1.DEFAULT_THEME.successColor },
    errorColor: { type: String, default: site_js_1.DEFAULT_THEME.errorColor },
    cardStyle: { type: String, enum: ["elevated", "bordered", "flat"], default: "elevated" },
    borderRadius: { type: String, enum: ["md", "lg", "xl", "2xl"], default: "lg" },
    fontHeading: { type: String, default: site_js_1.DEFAULT_THEME.fontHeading },
    fontBody: { type: String, default: site_js_1.DEFAULT_THEME.fontBody },
    buttonStyle: { type: String, enum: ["rounded", "pill", "square"], default: "rounded" },
    profileLayout: { type: String, enum: ["centered", "split"], default: "centered" },
    sectionVisibility: {
        type: Map,
        of: Boolean,
        default: () => new Map(Object.entries(site_js_1.DEFAULT_THEME.sectionVisibility)),
    },
    sectionOrder: { type: [String], default: site_js_1.DEFAULT_THEME.sectionOrder },
}, { timestamps: true });
exports.ThemeSettingsModel = mongoose_1.default.models.ThemeSettings ||
    mongoose_1.default.model("ThemeSettings", ThemeSettingsSchema);
