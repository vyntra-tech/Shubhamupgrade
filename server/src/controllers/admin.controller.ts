import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import type { Response } from "express";
import { connectToDatabase } from "../config/db.js";
import {
  DEFAULT_APPEARANCE,
  SOCIAL_PLATFORM_META,
  type SocialPlatformKey,
} from "../constants/site.js";
import {
  ActivityLogModel,
  AdminModel,
  AppearanceModel,
  LinkModel,
  ProfileModel,
  SocialLinkModel,
} from "../models/index.js";
import {
  ensureDefaultSiteData,
  serializeAppearance,
  serializeLink,
  serializeProfile,
  serializeSocialLink,
} from "../services/bootstrap.service.js";
import {
  deleteImageFromGridFSIfUnused,
  uploadImageToGridFS,
  validateImageUpload,
} from "../services/imageStorage.service.js";
import { logAdminActivity, type AuthenticatedRequest } from "../middleware/auth.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { accountUpdateSchema } from "../validators/auth.js";
import { appearanceUpdateSchema } from "../validators/appearance.js";
import {
  linkInputSchema,
  linkReorderSchema,
  linkUpdateSchema,
} from "../validators/link.js";
import { profileUpdateSchema } from "../validators/profile.js";
import {
  socialLinkInputSchema,
  socialLinkReorderSchema,
  socialLinkUpdateSchema,
} from "../validators/socialLink.js";

const VALID_UPLOAD_FOLDERS = new Set([
  "profiles",
  "logos",
  "thumbnails",
  "covers",
  "favicons",
  "social",
  "backgrounds",
  "general",
]);

function normalizeSocialUrl(platform: SocialPlatformKey, rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (
    platform === "email" &&
    trimmed &&
    !trimmed.toLowerCase().startsWith("mailto:") &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  ) {
    return `mailto:${trimmed}`;
  }
  return trimmed;
}

export async function getAdminDashboard(_req: AuthenticatedRequest, res: Response) {
  await ensureDefaultSiteData();

  const [
    totalLinks,
    activeLinks,
    hiddenLinks,
    pinnedLinks,
    featuredLinks,
    socialLinksCount,
    recentLinks,
    recentActivity,
  ] = await Promise.all([
    LinkModel.countDocuments(),
    LinkModel.countDocuments({ isActive: true }),
    LinkModel.countDocuments({ isActive: false }),
    LinkModel.countDocuments({ isPinned: true }),
    LinkModel.countDocuments({ isFeatured: true }),
    SocialLinkModel.countDocuments({ isActive: true }),
    LinkModel.find().sort({ updatedAt: -1 }).limit(6).lean(),
    ActivityLogModel.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return sendSuccess(res, {
    stats: {
      totalLinks,
      activeLinks,
      hiddenLinks,
      pinnedLinks,
      featuredLinks,
      socialLinksCount,
    },
    recentLinks: recentLinks.map(serializeLink),
    recentActivity: recentActivity.map((item) => ({
      _id: String(item._id),
      action: item.action,
      entityType: item.entityType,
      summary: item.summary,
      adminEmail: item.adminEmail,
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : "",
    })),
  });
}

// ---------- Links CRUD ----------

export async function listAdminLinks(_req: AuthenticatedRequest, res: Response) {
  await ensureDefaultSiteData();
  const links = await LinkModel.find()
    .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
    .lean();
  return sendSuccess(res, { items: links.map(serializeLink) });
}

export async function createAdminLink(req: AuthenticatedRequest, res: Response) {
  const parsed = linkInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  await ensureDefaultSiteData();
  const count = await LinkModel.countDocuments();
  const data = parsed.data;

  const created = await LinkModel.create({
    title: data.title,
    url: data.url,
    description: data.description || "",
    thumbnail: data.thumbnail || { url: "", publicId: "" },
    buttonLabel: data.buttonLabel || "",
    isActive: data.isActive ?? true,
    isFeatured: data.isFeatured ?? false,
    isPinned: data.isPinned ?? false,
    displayOrder: data.displayOrder ?? count,
  });

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "CREATE_LINK",
      entityType: "Link",
      entityId: String(created._id),
      summary: `Added link "${created.title}"`,
    });
  }

  return sendSuccess(res, { item: serializeLink(created) }, 201);
}

export async function reorderAdminLinks(req: AuthenticatedRequest, res: Response) {
  const parsed = linkReorderSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Invalid reorder payload", 400, parsed.error.flatten());
  }

  const validIds = parsed.data.orderedIds.filter((id) => mongoose.isValidObjectId(id));
  if (validIds.length !== parsed.data.orderedIds.length) {
    return sendError(res, "One or more link IDs are invalid.", 400);
  }

  await connectToDatabase();
  await LinkModel.bulkWrite(
    validIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index } },
      },
    }))
  );

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "REORDER_LINKS",
      entityType: "Link",
      summary: `Reordered ${validIds.length} links`,
    });
  }

  return sendSuccess(res, { reordered: true });
}

export async function updateAdminLink(req: AuthenticatedRequest, res: Response) {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Invalid link ID", 400);
  }

  const parsed = linkUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  await connectToDatabase();
  const existing = await LinkModel.findById(id).lean();
  if (!existing) {
    return sendError(res, "Link not found", 404);
  }

  const oldPublicId = existing.thumbnail?.publicId || "";
  const updated = await LinkModel.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  if (!updated) {
    return sendError(res, "Link not found", 404);
  }

  const newPublicId = updated.thumbnail?.publicId || "";
  if (oldPublicId && oldPublicId !== newPublicId) {
    await deleteImageFromGridFSIfUnused(oldPublicId, { model: "link", id }).catch(
      () => undefined
    );
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "UPDATE_LINK",
      entityType: "Link",
      entityId: id,
      summary: `Updated link "${updated.title}"`,
    });
  }

  return sendSuccess(res, { item: serializeLink(updated) });
}

export async function duplicateAdminLink(req: AuthenticatedRequest, res: Response) {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Invalid link ID", 400);
  }

  await connectToDatabase();
  const source = await LinkModel.findById(id).lean();
  if (!source) {
    return sendError(res, "Link not found", 404);
  }

  const count = await LinkModel.countDocuments();
  const duplicated = await LinkModel.create({
    title: `${source.title} (Copy)`.slice(0, 180),
    url: source.url,
    description: source.description || "",
    thumbnail: source.thumbnail || { url: "", publicId: "" },
    buttonLabel: source.buttonLabel || "",
    isActive: false,
    isFeatured: source.isFeatured,
    isPinned: false,
    displayOrder: count,
  });

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "DUPLICATE_LINK",
      entityType: "Link",
      entityId: String(duplicated._id),
      summary: `Duplicated link "${source.title}"`,
    });
  }

  return sendSuccess(res, { item: serializeLink(duplicated) }, 201);
}

export async function deleteAdminLink(req: AuthenticatedRequest, res: Response) {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Invalid link ID", 400);
  }

  await connectToDatabase();
  const deleted = await LinkModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return sendError(res, "Link not found", 404);
  }

  if (deleted.thumbnail?.publicId) {
    await deleteImageFromGridFSIfUnused(deleted.thumbnail.publicId, {
      model: "link",
      id,
    }).catch(() => undefined);
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "DELETE_LINK",
      entityType: "Link",
      entityId: id,
      summary: `Deleted link "${deleted.title}"`,
    });
  }

  return sendSuccess(res, { deletedId: id });
}

// ---------- Profile Settings ----------

export async function getAdminProfile(_req: AuthenticatedRequest, res: Response) {
  await ensureDefaultSiteData();
  const profile = await ProfileModel.findOne({ singletonKey: "primary" }).lean();
  return sendSuccess(res, { profile: serializeProfile(profile) });
}

export async function updateAdminProfile(req: AuthenticatedRequest, res: Response) {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  await ensureDefaultSiteData();
  const existing = await ProfileModel.findOne({ singletonKey: "primary" }).lean();
  const data = parsed.data;

  const updated = await ProfileModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $set: {
        name: data.name,
        username: data.username,
        bio: data.bio || "",
        tagline: data.tagline || "",
        profileImage: data.profileImage || { url: "", publicId: "" },
        brandLogo: data.brandLogo || { url: "", publicId: "" },
        coverImage: data.coverImage || { url: "", publicId: "" },
        favicon: data.favicon || { url: "", publicId: "" },
        contactEmail: data.contactEmail || "",
        footerText: data.footerText || "",
        websiteTitle: data.websiteTitle || "",
        websiteDescription: data.websiteDescription || "",
        whatsappCommunityUrl: data.whatsappCommunityUrl || "",
      },
    },
    { upsert: true, new: true }
  ).lean();

  // Safely prune replaced/removed GridFS images only if unused elsewhere
  const replacedIds = [
    [existing?.profileImage?.publicId, updated?.profileImage?.publicId],
    [existing?.brandLogo?.publicId, updated?.brandLogo?.publicId],
    [existing?.coverImage?.publicId, updated?.coverImage?.publicId],
    [existing?.favicon?.publicId, updated?.favicon?.publicId],
  ];
  for (const [oldId, newId] of replacedIds) {
    if (oldId && oldId !== newId) {
      await deleteImageFromGridFSIfUnused(oldId).catch(() => undefined);
    }
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "UPDATE_PROFILE",
      entityType: "Profile",
      summary: "Updated public profile and website metadata",
    });
  }

  return sendSuccess(res, { profile: serializeProfile(updated) });
}

// ---------- Social Links CRUD ----------

export async function listAdminSocialLinks(_req: AuthenticatedRequest, res: Response) {
  await ensureDefaultSiteData();
  const items = await SocialLinkModel.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return sendSuccess(res, { items: items.map(serializeSocialLink) });
}

export async function createAdminSocialLink(req: AuthenticatedRequest, res: Response) {
  const rawBody = { ...(req.body || {}) };
  if (
    rawBody.platform === "email" &&
    typeof rawBody.url === "string" &&
    rawBody.url.trim()
  ) {
    rawBody.url = normalizeSocialUrl("email", rawBody.url);
  }

  const parsed = socialLinkInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  await ensureDefaultSiteData();
  const count = await SocialLinkModel.countDocuments();
  const data = parsed.data;
  const meta = SOCIAL_PLATFORM_META[data.platform];

  const created = await SocialLinkModel.create({
    platform: data.platform,
    label: data.label,
    url: normalizeSocialUrl(data.platform, data.url),
    icon: data.icon || meta.icon,
    customImage: data.customImage || { url: "", publicId: "" },
    isActive: data.isActive ?? true,
    displayOrder: data.displayOrder ?? count,
  });

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "CREATE_SOCIAL_LINK",
      entityType: "SocialLink",
      entityId: String(created._id),
      summary: `Added social link "${created.label}" (${created.platform})`,
    });
  }

  return sendSuccess(res, { item: serializeSocialLink(created) }, 201);
}

export async function reorderAdminSocialLinks(
  req: AuthenticatedRequest,
  res: Response
) {
  const parsed = socialLinkReorderSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Invalid reorder payload", 400, parsed.error.flatten());
  }

  const validIds = parsed.data.orderedIds.filter((id) => mongoose.isValidObjectId(id));
  if (validIds.length !== parsed.data.orderedIds.length) {
    return sendError(res, "One or more social link IDs are invalid.", 400);
  }

  await connectToDatabase();
  await SocialLinkModel.bulkWrite(
    validIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index } },
      },
    }))
  );

  return sendSuccess(res, { reordered: true });
}

export async function updateAdminSocialLink(
  req: AuthenticatedRequest,
  res: Response
) {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Invalid social link ID", 400);
  }

  await connectToDatabase();
  const existing = await SocialLinkModel.findById(id).lean();
  if (!existing) {
    return sendError(res, "Social link not found", 404);
  }

  const rawBody = { ...(req.body || {}) };
  const effectivePlatform = (rawBody.platform || existing.platform) as SocialPlatformKey;
  if (typeof rawBody.url === "string") {
    rawBody.url = normalizeSocialUrl(effectivePlatform, rawBody.url);
  }

  const parsed = socialLinkUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  const updateFields: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.platform && !parsed.data.icon) {
    updateFields.icon = SOCIAL_PLATFORM_META[parsed.data.platform].icon;
  }

  const oldPublicId = existing.customImage?.publicId || "";
  const updated = await SocialLinkModel.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true }
  ).lean();

  if (!updated) {
    return sendError(res, "Social link not found", 404);
  }

  const newPublicId = updated.customImage?.publicId || "";
  if (oldPublicId && oldPublicId !== newPublicId) {
    await deleteImageFromGridFSIfUnused(oldPublicId, {
      model: "socialLink",
      id,
    }).catch(() => undefined);
  }

  return sendSuccess(res, { item: serializeSocialLink(updated) });
}

export async function deleteAdminSocialLink(
  req: AuthenticatedRequest,
  res: Response
) {
  const id = String(req.params.id || "");
  if (!mongoose.isValidObjectId(id)) {
    return sendError(res, "Invalid social link ID", 400);
  }

  await connectToDatabase();
  const deleted = await SocialLinkModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return sendError(res, "Social link not found", 404);
  }

  if (deleted.customImage?.publicId) {
    await deleteImageFromGridFSIfUnused(deleted.customImage.publicId, {
      model: "socialLink",
      id,
    }).catch(() => undefined);
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "DELETE_SOCIAL_LINK",
      entityType: "SocialLink",
      entityId: id,
      summary: `Deleted social link "${deleted.label}"`,
    });
  }

  return sendSuccess(res, { deletedId: id });
}

// ---------- Appearance Settings ----------

export async function getAdminAppearance(_req: AuthenticatedRequest, res: Response) {
  await ensureDefaultSiteData();
  const appearance = await AppearanceModel.findOne({ singletonKey: "primary" }).lean();
  return sendSuccess(res, { appearance: serializeAppearance(appearance) });
}

export async function updateAdminAppearance(
  req: AuthenticatedRequest,
  res: Response
) {
  const parsed = appearanceUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  await ensureDefaultSiteData();
  const existing = await AppearanceModel.findOne({ singletonKey: "primary" }).lean();
  const oldPublicId = existing?.backgroundImage?.publicId || "";

  const updated = await AppearanceModel.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $set: {
        ...parsed.data,
        backgroundImage: parsed.data.backgroundImage || { url: "", publicId: "" },
      },
    },
    { upsert: true, new: true }
  ).lean();

  const newPublicId = updated?.backgroundImage?.publicId || "";
  if (oldPublicId && oldPublicId !== newPublicId) {
    await deleteImageFromGridFSIfUnused(oldPublicId).catch(() => undefined);
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "UPDATE_APPEARANCE",
      entityType: "Appearance",
      summary: "Updated appearance and layout settings",
    });
  }

  return sendSuccess(res, { appearance: serializeAppearance(updated) });
}

export async function resetAdminAppearance(
  req: AuthenticatedRequest,
  res: Response
) {
  await ensureDefaultSiteData();
  const existing = await AppearanceModel.findOne({ singletonKey: "primary" }).lean();
  const oldPublicId = existing?.backgroundImage?.publicId || "";

  const resetDoc = await AppearanceModel.findOneAndUpdate(
    { singletonKey: "primary" },
    { $set: DEFAULT_APPEARANCE },
    { upsert: true, new: true }
  ).lean();

  if (oldPublicId) {
    await deleteImageFromGridFSIfUnused(oldPublicId).catch(() => undefined);
  }

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "RESET_APPEARANCE",
      entityType: "Appearance",
      summary: "Reset appearance to default Shubham Upgrade theme",
    });
  }

  return sendSuccess(res, { appearance: serializeAppearance(resetDoc) });
}

// ---------- Account Settings ----------

export async function getAdminAccount(req: AuthenticatedRequest, res: Response) {
  return sendSuccess(res, {
    account: req.actor
      ? {
          id: req.actor.id,
          name: req.actor.name,
          email: req.actor.email,
          role: req.actor.role,
        }
      : null,
  });
}

export async function updateAdminAccount(req: AuthenticatedRequest, res: Response) {
  const parsed = accountUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400, parsed.error.flatten());
  }

  if (!req.actor) {
    return sendError(res, "Unauthorized", 401);
  }

  await connectToDatabase();
  const admin = await AdminModel.findById(req.actor.id);
  if (!admin) {
    return sendError(res, "Administrator account not found", 404);
  }

  const validPassword = await bcrypt.compare(
    parsed.data.currentPassword,
    admin.passwordHash
  );
  if (!validPassword) {
    return sendError(res, "Current password is incorrect.", 401);
  }

  admin.name = parsed.data.name;
  admin.email = parsed.data.email;
  if (parsed.data.newPassword) {
    admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  }
  await admin.save();

  await logAdminActivity({
    admin: req.actor,
    action: "UPDATE_ACCOUNT",
    entityType: "Admin",
    entityId: String(admin._id),
    summary: `Updated administrator account (${admin.email})`,
  });

  return sendSuccess(res, {
    account: {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
}

// ---------- MongoDB GridFS Image Uploads ----------

export async function uploadImage(req: AuthenticatedRequest, res: Response) {
  const file = req.file;
  const rawFolder = typeof req.body?.folder === "string" ? req.body.folder : "general";
  const folder = VALID_UPLOAD_FOLDERS.has(rawFolder) ? rawFolder : "general";

  if (!file || !file.buffer) {
    return sendError(res, "Please select a JPEG, PNG, or WebP image file.", 400);
  }

  const validation = validateImageUpload({
    type: file.mimetype,
    size: file.size,
    buffer: file.buffer,
  });
  if (!validation.valid) {
    return sendError(res, validation.error || "Invalid image file", 400);
  }

  const result = await uploadImageToGridFS({
    buffer: file.buffer,
    filename: file.originalname,
    mimeType: file.mimetype,
    folder,
    uploadedBy: req.actor?.email || "",
  });

  if (req.actor) {
    await logAdminActivity({
      admin: req.actor,
      action: "UPLOAD_IMAGE",
      entityType: "Media",
      entityId: result.fileId,
      summary: `Uploaded image to GridFS (${folder})`,
    });
  }

  return sendSuccess(res, result, 201);
}

export async function deleteUploadedImage(req: AuthenticatedRequest, res: Response) {
  const fileId =
    typeof req.params.id === "string" && req.params.id.trim()
      ? req.params.id.trim()
      : typeof req.query.publicId === "string"
      ? req.query.publicId.trim()
      : typeof req.body?.publicId === "string"
      ? req.body.publicId.trim()
      : "";

  if (!fileId) {
    return sendError(res, "Image ID is required.", 400);
  }

  if (!mongoose.isValidObjectId(fileId)) {
    return sendError(res, "Invalid image ID.", 400);
  }

  const result = await deleteImageFromGridFSIfUnused(fileId);
  return sendSuccess(res, result);
}
