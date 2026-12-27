"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_IMAGE_SIZE_BYTES = exports.ALLOWED_IMAGE_MIME_TYPES = void 0;
exports.detectImageMimeFromBuffer = detectImageMimeFromBuffer;
exports.validateImageUpload = validateImageUpload;
exports.getGridFSBucket = getGridFSBucket;
exports.uploadImageToGridFS = uploadImageToGridFS;
exports.getPublicImageFromGridFS = getPublicImageFromGridFS;
exports.isImageReferencedElsewhere = isImageReferencedElsewhere;
exports.deleteImageFromGridFSIfUnused = deleteImageFromGridFSIfUnused;
const node_stream_1 = require("node:stream");
const mongoose_1 = __importDefault(require("mongoose"));
const db_js_1 = require("../config/db.js");
const index_js_1 = require("../models/index.js");
exports.ALLOWED_IMAGE_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);
exports.MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const GRIDFS_BUCKET_NAME = "images";
function detectImageMimeFromBuffer(buffer) {
    if (!buffer || buffer.length < 12) {
        // JPEG can technically be smaller than 12 bytes only in degenerate stubs, check length >= 3
        if (buffer &&
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff) {
            return "image/jpeg";
        }
        return null;
    }
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return "image/jpeg";
    }
    if (buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a) {
        return "image/png";
    }
    if (buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP") {
        return "image/webp";
    }
    return null;
}
function validateImageUpload(file) {
    if (!exports.ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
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
    if (file.buffer) {
        const detected = detectImageMimeFromBuffer(file.buffer);
        if (!detected) {
            return {
                valid: false,
                error: "File content is not a valid JPEG, PNG, or WebP image.",
            };
        }
    }
    return { valid: true };
}
async function getGridFSBucket() {
    await (0, db_js_1.connectToDatabase)();
    const db = mongoose_1.default.connection.db;
    if (!db) {
        throw new Error("MongoDB connection is not initialized.");
    }
    return new mongoose_1.default.mongo.GridFSBucket(db, {
        bucketName: GRIDFS_BUCKET_NAME,
    });
}
async function uploadImageToGridFS(params) {
    const detectedMime = detectImageMimeFromBuffer(params.buffer) || params.mimeType;
    const bucket = await getGridFSBucket();
    const safeName = (params.filename || "image")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 120);
    return new Promise((resolve, reject) => {
        const uploadStream = bucket.openUploadStream(safeName, {
            metadata: {
                mimeType: detectedMime,
                folder: params.folder || "general",
                size: params.buffer.length,
                isPublic: true,
                uploadedBy: params.uploadedBy || "",
                uploadedAt: new Date(),
            },
        });
        uploadStream.on("error", (err) => {
            reject(err);
        });
        uploadStream.on("finish", () => {
            const fileId = String(uploadStream.id);
            const imageUrl = `/api/images/${fileId}`;
            resolve({
                fileId,
                publicId: fileId,
                url: imageUrl,
                secureUrl: imageUrl,
                mimeType: detectedMime,
                size: params.buffer.length,
            });
        });
        node_stream_1.Readable.from(params.buffer).pipe(uploadStream);
    });
}
async function getPublicImageFromGridFS(id) {
    if (!mongoose_1.default.isValidObjectId(id)) {
        return null;
    }
    const bucket = await getGridFSBucket();
    const objectId = new mongoose_1.default.Types.ObjectId(id);
    const fileDoc = await bucket.find({ _id: objectId }).next();
    if (!fileDoc) {
        return null;
    }
    // Only expose images explicitly intended for public display
    if (fileDoc.metadata?.isPublic === false) {
        return null;
    }
    const rawMime = typeof fileDoc.metadata?.mimeType === "string"
        ? fileDoc.metadata.mimeType
        : "";
    const mimeType = exports.ALLOWED_IMAGE_MIME_TYPES.has(rawMime)
        ? rawMime
        : "application/octet-stream";
    if (!exports.ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
        return null;
    }
    const stream = bucket.openDownloadStream(objectId);
    return {
        file: fileDoc,
        mimeType,
        stream,
    };
}
async function isImageReferencedElsewhere(fileId, exclude) {
    if (!fileId)
        return false;
    const urlPath = `/api/images/${fileId}`;
    const [profileRef, appearanceRef, linkRef, socialRef] = await Promise.all([
        index_js_1.ProfileModel.exists({
            $or: [
                { "profileImage.publicId": fileId },
                { "profileImage.url": urlPath },
                { "brandLogo.publicId": fileId },
                { "brandLogo.url": urlPath },
                { "coverImage.publicId": fileId },
                { "coverImage.url": urlPath },
                { "favicon.publicId": fileId },
                { "favicon.url": urlPath },
            ],
        }),
        index_js_1.AppearanceModel.exists({
            $or: [
                { "backgroundImage.publicId": fileId },
                { "backgroundImage.url": urlPath },
            ],
        }),
        index_js_1.LinkModel.exists({
            $and: [
                {
                    $or: [{ "thumbnail.publicId": fileId }, { "thumbnail.url": urlPath }],
                },
                ...(exclude?.model === "link" ? [{ _id: { $ne: exclude.id } }] : []),
            ],
        }),
        index_js_1.SocialLinkModel.exists({
            $and: [
                {
                    $or: [{ "customImage.publicId": fileId }, { "customImage.url": urlPath }],
                },
                ...(exclude?.model === "socialLink" ? [{ _id: { $ne: exclude.id } }] : []),
            ],
        }),
    ]);
    return Boolean(profileRef || appearanceRef || linkRef || socialRef);
}
async function deleteImageFromGridFSIfUnused(fileId, exclude) {
    if (!fileId || !mongoose_1.default.isValidObjectId(fileId)) {
        return { deleted: false, reason: "invalid_or_external_id" };
    }
    const stillReferenced = await isImageReferencedElsewhere(fileId, exclude);
    if (stillReferenced) {
        return { deleted: false, reason: "referenced_elsewhere" };
    }
    const bucket = await getGridFSBucket();
    const objectId = new mongoose_1.default.Types.ObjectId(fileId);
    const existing = await bucket.find({ _id: objectId }).next();
    if (!existing) {
        return { deleted: false, reason: "not_found" };
    }
    await bucket.delete(objectId);
    return { deleted: true, deletedId: fileId };
}
