import { Readable } from "node:stream";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import {
  AppearanceModel,
  LinkModel,
  ProfileModel,
  SocialLinkModel,
} from "../models/index.js";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const GRIDFS_BUCKET_NAME = "images";

export function detectImageMimeFromBuffer(
  buffer: Buffer
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (!buffer || buffer.length < 12) {
    // JPEG can technically be smaller than 12 bytes only in degenerate stubs, check length >= 3
    if (
      buffer &&
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return "image/jpeg";
    }
    return null;
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export function validateImageUpload(file: {
  type: string;
  size: number;
  buffer?: Buffer;
}) {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Invalid file type. Allowed formats: JPEG, PNG, and WebP.",
    };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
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

export async function getGridFSBucket(): Promise<mongoose.mongo.GridFSBucket> {
  await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB connection is not initialized.");
  }
  return new mongoose.mongo.GridFSBucket(db, {
    bucketName: GRIDFS_BUCKET_NAME,
  });
}

export async function uploadImageToGridFS(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder: string;
  uploadedBy?: string;
}): Promise<{
  fileId: string;
  publicId: string;
  url: string;
  secureUrl: string;
  mimeType: string;
  size: number;
}> {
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

    Readable.from(params.buffer).pipe(uploadStream);
  });
}

export async function getPublicImageFromGridFS(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  const bucket = await getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(id);
  const fileDoc = await bucket.find({ _id: objectId }).next();

  if (!fileDoc) {
    return null;
  }

  // Only expose images explicitly intended for public display
  if (fileDoc.metadata?.isPublic === false) {
    return null;
  }

  const rawMime =
    typeof fileDoc.metadata?.mimeType === "string"
      ? fileDoc.metadata.mimeType
      : "";
  const mimeType = ALLOWED_IMAGE_MIME_TYPES.has(rawMime)
    ? rawMime
    : "application/octet-stream";

  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return null;
  }

  const stream = bucket.openDownloadStream(objectId);
  return {
    file: fileDoc,
    mimeType,
    stream,
  };
}

export async function isImageReferencedElsewhere(
  fileId: string,
  exclude?: { model: "link" | "socialLink"; id: string }
): Promise<boolean> {
  if (!fileId) return false;
  const urlPath = `/api/images/${fileId}`;

  const [profileRef, appearanceRef, linkRef, socialRef] = await Promise.all([
    ProfileModel.exists({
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
    AppearanceModel.exists({
      $or: [
        { "backgroundImage.publicId": fileId },
        { "backgroundImage.url": urlPath },
      ],
    }),
    LinkModel.exists({
      $and: [
        {
          $or: [{ "thumbnail.publicId": fileId }, { "thumbnail.url": urlPath }],
        },
        ...(exclude?.model === "link" ? [{ _id: { $ne: exclude.id } }] : []),
      ],
    }),
    SocialLinkModel.exists({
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

export async function deleteImageFromGridFSIfUnused(
  fileId: string | undefined | null,
  exclude?: { model: "link" | "socialLink"; id: string }
): Promise<{ deleted: boolean; reason?: string; deletedId?: string }> {
  if (!fileId || !mongoose.isValidObjectId(fileId)) {
    return { deleted: false, reason: "invalid_or_external_id" };
  }

  const stillReferenced = await isImageReferencedElsewhere(fileId, exclude);
  if (stillReferenced) {
    return { deleted: false, reason: "referenced_elsewhere" };
  }

  const bucket = await getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  const existing = await bucket.find({ _id: objectId }).next();
  if (!existing) {
    return { deleted: false, reason: "not_found" };
  }

  await bucket.delete(objectId);
  return { deleted: true, deletedId: fileId };
}
