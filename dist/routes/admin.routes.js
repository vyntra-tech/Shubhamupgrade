"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const admin_controller_js_1 = require("../controllers/admin.controller.js");
const auth_js_1 = require("../middleware/auth.js");
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const imageStorage_service_js_1 = require("../services/imageStorage.service.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: imageStorage_service_js_1.MAX_IMAGE_SIZE_BYTES },
    fileFilter: (_req, file, cb) => {
        if (!imageStorage_service_js_1.ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            cb(new Error("Invalid file type. Allowed formats: JPEG, PNG, and WebP."));
            return;
        }
        cb(null, true);
    },
});
function handleSingleImageUpload(req, res, next) {
    upload.single("file")(req, res, (err) => {
        if (!err) {
            next();
            return;
        }
        if (err instanceof multer_1.default.MulterError) {
            const msg = err.code === "LIMIT_FILE_SIZE"
                ? "File size exceeds 5 MB limit."
                : err.message || "File upload error.";
            (0, apiResponse_js_1.sendError)(res, msg, 400);
            return;
        }
        (0, apiResponse_js_1.sendError)(res, err instanceof Error ? err.message : "Invalid multipart image upload.", 400);
    });
}
router.use(auth_js_1.requireAdmin);
router.get("/dashboard", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.getAdminDashboard));
router.get("/links", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.listAdminLinks));
router.post("/links", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.createAdminLink));
router.patch("/links/reorder", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.reorderAdminLinks));
router.patch("/links/:id", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.updateAdminLink));
router.delete("/links/:id", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.deleteAdminLink));
router.post("/links/:id/duplicate", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.duplicateAdminLink));
router.get("/profile", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.getAdminProfile));
router.put("/profile", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.updateAdminProfile));
router.get("/social-links", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.listAdminSocialLinks));
router.post("/social-links", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.createAdminSocialLink));
router.patch("/social-links/reorder", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.reorderAdminSocialLinks));
router.patch("/social-links/:id", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.updateAdminSocialLink));
router.delete("/social-links/:id", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.deleteAdminSocialLink));
router.get("/appearance", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.getAdminAppearance));
router.put("/appearance", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.updateAdminAppearance));
router.post("/appearance/reset", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.resetAdminAppearance));
router.get("/account", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.getAdminAccount));
router.put("/account", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.updateAdminAccount));
router.post("/uploads", handleSingleImageUpload, (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.uploadImage));
router.delete("/uploads/:id", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.deleteUploadedImage));
router.delete("/uploads", (0, errorHandler_js_1.asyncHandler)(admin_controller_js_1.deleteUploadedImage));
exports.default = router;
