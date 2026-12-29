import mongoose from "mongoose";
import type { Request, Response } from "express";
import { connectToDatabase } from "../config/db.js";
import {
  AppearanceModel,
  LinkModel,
  ProfileModel,
  SocialLinkModel,
} from "../models/index.js";
import {
  ensureDefaultSiteData,
  getPublicLandingBundle,
  serializeAppearance,
  serializeLink,
  serializeProfile,
  serializeSocialLink,
} from "../services/bootstrap.service.js";
import { getPublicImageFromGridFS } from "../services/imageStorage.service.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";

export async function healthCheck(_req: Request, res: Response) {
  try {
    await connectToDatabase();
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        error: "Database is disconnected.",
        data: {
          status: "degraded",
          dbState: "disconnected",
          timestamp: new Date().toISOString(),
        },
      });
    }
    return sendSuccess(res, {
      status: "ok",
      dbState: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(
      "[HealthCheck] Database check failed:",
      err instanceof Error ? err.message : err
    );
    return res.status(503).json({
      success: false,
      error: "Database service unavailable.",
      data: {
        status: "degraded",
        dbState: "disconnected",
        timestamp: new Date().toISOString(),
      },
    });
  }
}

export async function getLanding(_req: Request, res: Response) {
  const bundle = await getPublicLandingBundle();
  return sendSuccess(res, bundle);
}

export async function getProfile(_req: Request, res: Response) {
  await ensureDefaultSiteData();
  const profile = await ProfileModel.findOne({ singletonKey: "primary" }).lean();
  return sendSuccess(res, { profile: serializeProfile(profile) });
}

export async function getLinks(_req: Request, res: Response) {
  await ensureDefaultSiteData();
  const links = await LinkModel.find({ isActive: true })
    .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
    .lean();
  return sendSuccess(res, { items: links.map(serializeLink) });
}

export async function getSocialLinks(_req: Request, res: Response) {
  await ensureDefaultSiteData();
  const socialLinks = await SocialLinkModel.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return sendSuccess(res, { items: socialLinks.map(serializeSocialLink) });
}

export async function getAppearance(_req: Request, res: Response) {
  await ensureDefaultSiteData();
  const appearance = await AppearanceModel.findOne({ singletonKey: "primary" }).lean();
  return sendSuccess(res, { appearance: serializeAppearance(appearance) });
}

export async function servePublicImage(req: Request, res: Response) {
  const id = String(req.params.id || "").trim();
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Image not found.", 404);
  }

  const etag = `"${id}"`;
  if (req.headers["if-none-match"] === etag) {
    return res.status(304).end();
  }

  const asset = await getPublicImageFromGridFS(id);
  if (!asset) {
    return sendError(res, "Image not found.", 404);
  }

  res.setHeader("Content-Type", asset.mimeType);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("ETag", etag);
  if (typeof asset.file.length === "number") {
    res.setHeader("Content-Length", String(asset.file.length));
  }

  asset.stream.on("error", () => {
    if (!res.headersSent) {
      res.status(404).json({ success: false, error: "Image stream unavailable." });
    } else {
      res.end();
    }
  });

  asset.stream.pipe(res);
}
