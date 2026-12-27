"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_IMAGE_SIZE_BYTES = void 0;
exports.isCloudinaryConfigured = isCloudinaryConfigured;
exports.validateImageUpload = validateImageUpload;
exports.uploadImageBufferToCloudinary = uploadImageBufferToCloudinary;
exports.isPublicIdReferenced = isPublicIdReferenced;
exports.deleteCloudinaryAssetIfUnused = deleteCloudinaryAssetIfUnused;
const cloudinary_1 = require("cloudinary");
const env_js_1 = require("../config/env.js");
const index_js_1 = require("../models/index.js");
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);
exports.MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
function isCloudinaryConfigured() {
    return Boolean(env_js_1.env.CLOUDINARY_CLOUD_NAME &&
        env_js_1.env.CLOUDINARY_API_KEY &&
        env_js_1.env.CLOUDINARY_API_SECRET);
}
function configureCloudinary() {
    if (!isCloudinaryConfigured()) {
        throw new Error("Cloudinary environment credentials are not configured.");
    }
    cloudinary_1.v2.config({
        cloud_name: env_js_1.env.CLOUDINARY_CLOUD_NAME,
        api_key: env_js_1.env.CLOUDINARY_API_KEY,
        api_secret: env_js_1.env.CLOUDINARY_API_SECRET,
        secure: true,
    });
}
function validateImageUpload(file) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return {
            valid: false,
            error: "Invalid file type. Allowed formats: JPEG, PNG, and WebP.",
        };
    }
    if (file.size <= 0 || file.size > exports.MAX_IMAGE_SIZE_BYTES) {
        return {
            valid: false,
            error: "File size must be greater than 0 and under 5 MB.",
        };
    }
    return { valid: true };
}
async function uploadImageBufferToCloudinary(params) {
    configureCloudinary();
    return new Promise((resolve, reject) => {
        const stream = cloudinary_1.v2.uploader.upload_stream({
            folder: `shubham-upgrade/${params.folder}`,
            resource_type: "image",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
        }, (error, result) => {
            if (error || !result) {
                reject(error || new Error("Cloudinary upload failed"));
                return;
            }
            resolve({
                secureUrl: result.secure_url,
                publicId: result.public_id,
                width: result.width,
                height: result.height,
            });
        });
        stream.end(params.buffer);
    });
}
async function isPublicIdReferenced(publicId, exclude) {
    if (!publicId)
        return false;
    const [profileRef, appearanceRef, linkRef, socialRef] = await Promise.all([
        index_js_1.ProfileModel.exists({
            $or: [
                { "profileImage.publicId": publicId },
                { "brandLogo.publicId": publicId },
                { "coverImage.publicId": publicId },
                { "favicon.publicId": publicId },
            ],
        }),
        index_js_1.AppearanceModel.exists({
            "backgroundImage.publicId": publicId,
        }),
        index_js_1.LinkModel.exists({
            "thumbnail.publicId": publicId,
            ...(exclude?.model === "link" ? { _id: { $ne: exclude.id } } : {}),
        }),
        index_js_1.SocialLinkModel.exists({
            "customImage.publicId": publicId,
            ...(exclude?.model === "socialLink" ? { _id: { $ne: exclude.id } } : {}),
        }),
    ]);
    return Boolean(profileRef || appearanceRef || linkRef || socialRef);
}
async function deleteCloudinaryAssetIfUnused(publicId, exclude) {
    if (!publicId)
        return { deleted: false, reason: "empty_public_id" };
    if (!isCloudinaryConfigured()) {
        return { deleted: false, reason: "cloudinary_not_configured" };
    }
    const stillReferenced = await isPublicIdReferenced(publicId, exclude);
    if (stillReferenced) {
        return { deleted: false, reason: "referenced_elsewhere" };
    }
    configureCloudinary();
    const res = await cloudinary_1.v2.uploader.destroy(publicId, { resource_type: "image" });
    return { deleted: res.result === "ok" };
}
