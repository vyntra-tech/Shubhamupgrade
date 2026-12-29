import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_PROFILE,
  SOCIAL_PLATFORM_KEYS,
  SOCIAL_PLATFORM_META,
  type SocialPlatformKey,
} from "../constants/site.js";
import {
  AppearanceModel,
  LinkModel,
  ProfileModel,
  SocialLinkModel,
  type IAppearance,
  type ILink,
  type IProfile,
  type ISocialLink,
} from "../models/index.js";
import type {
  AppearanceDTO,
  ImageAssetDTO,
  LinkDTO,
  ProfileDTO,
  PublicLandingBundle,
  SocialLinkDTO,
} from "../types/index.js";

let initialized = false;
let pendingInit: Promise<void> | null = null;

const LOCALHOST_IMAGE_URL_REGEX =
  /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/api\/images\/([a-f0-9]{24}))$/i;

function normalizeStoredImageUrl(rawUrl: string): { url: string; extractedId?: string } {
  const trimmed = rawUrl.trim();
  const match = trimmed.match(LOCALHOST_IMAGE_URL_REGEX);
  if (match?.[1]) {
    return { url: match[1], extractedId: match[2] };
  }
  return { url: trimmed };
}

function normalizeAsset(
  asset?: Partial<ImageAssetDTO> | null,
  legacyUrl?: string
): ImageAssetDTO {
  if (asset && typeof asset.url === "string" && asset.url.trim()) {
    const normalized = normalizeStoredImageUrl(asset.url);
    return {
      url: normalized.url,
      publicId:
        (typeof asset.publicId === "string" ? asset.publicId.trim() : "") ||
        normalized.extractedId ||
        "",
    };
  }
  if (typeof legacyUrl === "string" && legacyUrl.trim()) {
    const normalized = normalizeStoredImageUrl(legacyUrl);
    return { url: normalized.url, publicId: normalized.extractedId || "" };
  }
  return { url: "", publicId: "" };
}

type ProfileLike = Partial<
  ProfileDTO & {
    brandName?: string;
    profileImageUrl?: string;
    logoUrl?: string;
    coverImageUrl?: string;
    whatsappUrl?: string;
  }
>;

export function serializeProfile(
  doc: IProfile | ProfileLike | Record<string, unknown> | null | undefined
): ProfileDTO {
  const raw = (doc || {}) as ProfileLike;
  return {
    name: raw.name || raw.brandName || DEFAULT_PROFILE.name,
    username: raw.username || DEFAULT_PROFILE.username,
    bio: raw.bio ?? DEFAULT_PROFILE.bio,
    tagline: raw.tagline ?? DEFAULT_PROFILE.tagline,
    profileImage: normalizeAsset(raw.profileImage, raw.profileImageUrl),
    brandLogo: normalizeAsset(raw.brandLogo, raw.logoUrl),
    coverImage: normalizeAsset(raw.coverImage, raw.coverImageUrl),
    favicon: normalizeAsset(raw.favicon),
    contactEmail: raw.contactEmail || "",
    footerText: raw.footerText ?? DEFAULT_PROFILE.footerText,
    websiteTitle: raw.websiteTitle || DEFAULT_PROFILE.websiteTitle,
    websiteDescription: raw.websiteDescription || DEFAULT_PROFILE.websiteDescription,
    whatsappCommunityUrl: raw.whatsappCommunityUrl || raw.whatsappUrl || "",
  };
}

export function serializeLink(doc: ILink | (Record<string, unknown> & { _id: unknown })): LinkDTO {
  const raw = doc as Partial<ILink> & { _id: unknown };
  return {
    _id: String(raw._id),
    title: raw.title || "",
    url: raw.url || "",
    description: raw.description || "",
    thumbnail: normalizeAsset(raw.thumbnail),
    buttonLabel: raw.buttonLabel || "",
    isActive: raw.isActive ?? true,
    isFeatured: raw.isFeatured ?? false,
    isPinned: raw.isPinned ?? false,
    displayOrder: typeof raw.displayOrder === "number" ? raw.displayOrder : 0,
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export function serializeSocialLink(
  doc: ISocialLink | (Record<string, unknown> & { _id: unknown })
): SocialLinkDTO {
  const raw = doc as Partial<ISocialLink> & { _id: unknown };
  const candidate = String(raw.platform || "website").toLowerCase() as SocialPlatformKey;
  const platform = SOCIAL_PLATFORM_KEYS.includes(candidate) ? candidate : "website";
  return {
    _id: String(raw._id),
    platform,
    label: raw.label || SOCIAL_PLATFORM_META[platform].label,
    url: raw.url || "",
    icon: raw.icon || SOCIAL_PLATFORM_META[platform].icon,
    customImage: normalizeAsset(raw.customImage),
    isActive: raw.isActive ?? raw.isVisible ?? true,
    displayOrder: typeof raw.displayOrder === "number" ? raw.displayOrder : 0,
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export function serializeAppearance(
  doc: IAppearance | Partial<AppearanceDTO> | Record<string, unknown> | null | undefined
): AppearanceDTO {
  const raw = (doc || {}) as Partial<AppearanceDTO>;
  return {
    pageBackgroundColor:
      raw.pageBackgroundColor || DEFAULT_APPEARANCE.pageBackgroundColor,
    backgroundImage: normalizeAsset(raw.backgroundImage),
    primaryAccentColor: raw.primaryAccentColor || DEFAULT_APPEARANCE.primaryAccentColor,
    secondaryAccentColor:
      raw.secondaryAccentColor || DEFAULT_APPEARANCE.secondaryAccentColor,
    textColor: raw.textColor || DEFAULT_APPEARANCE.textColor,
    mutedTextColor: raw.mutedTextColor || DEFAULT_APPEARANCE.mutedTextColor,
    cardBackgroundColor:
      raw.cardBackgroundColor || DEFAULT_APPEARANCE.cardBackgroundColor,
    buttonColor: raw.buttonColor || DEFAULT_APPEARANCE.buttonColor,
    buttonTextColor: raw.buttonTextColor || DEFAULT_APPEARANCE.buttonTextColor,
    fontFamily: raw.fontFamily || DEFAULT_APPEARANCE.fontFamily,
    cardBorderRadius: raw.cardBorderRadius || DEFAULT_APPEARANCE.cardBorderRadius,
    profileImageSize: raw.profileImageSize || DEFAULT_APPEARANCE.profileImageSize,
    showCoverBanner: raw.showCoverBanner ?? DEFAULT_APPEARANCE.showCoverBanner,
    showSocialIcons: raw.showSocialIcons ?? DEFAULT_APPEARANCE.showSocialIcons,
    showFooter: raw.showFooter ?? DEFAULT_APPEARANCE.showFooter,
    linkLayout: raw.linkLayout || DEFAULT_APPEARANCE.linkLayout,
  };
}

async function migrateHistoricalDataIfNeeded(): Promise<void> {
  const db = mongoose.connection.db;
  if (!db) return;

  // 1. Migrate legacy SEO + Profile fields non-destructively into Profile
  const profileDoc = await ProfileModel.findOne({ singletonKey: "primary" }).lean();
  if (profileDoc) {
    const legacySeo = await db
      .collection("seosettings")
      .findOne({ singletonKey: "primary" })
      .catch(() => null);
    const patch: Record<string, unknown> = {};
    if (!profileDoc.name && profileDoc.brandName) patch.name = profileDoc.brandName;
    if (!profileDoc.profileImage?.url && profileDoc.profileImageUrl) {
      patch.profileImage = { url: profileDoc.profileImageUrl, publicId: "" };
    }
    if (!profileDoc.brandLogo?.url && profileDoc.logoUrl) {
      patch.brandLogo = { url: profileDoc.logoUrl, publicId: "" };
    }
    if (!profileDoc.coverImage?.url && profileDoc.coverImageUrl) {
      patch.coverImage = { url: profileDoc.coverImageUrl, publicId: "" };
    }
    if (!profileDoc.whatsappCommunityUrl && profileDoc.whatsappUrl) {
      patch.whatsappCommunityUrl = profileDoc.whatsappUrl;
    }
    if (!profileDoc.websiteTitle && legacySeo?.siteTitle) {
      patch.websiteTitle = legacySeo.siteTitle;
    }
    if (!profileDoc.websiteDescription && legacySeo?.siteDescription) {
      patch.websiteDescription = legacySeo.siteDescription;
    }
    if (Object.keys(patch).length > 0) {
      await ProfileModel.updateOne({ singletonKey: "primary" }, { $set: patch });
    }
  }

  // 2. Migrate compatible ThemeSettings if Appearance doc does not exist yet
  const existingAppearance = await AppearanceModel.findOne({ singletonKey: "primary" }).lean();
  if (!existingAppearance) {
    const legacyTheme = await db
      .collection("themesettings")
      .findOne({ singletonKey: "primary" })
      .catch(() => null);

    await AppearanceModel.create({
      singletonKey: "primary",
      pageBackgroundColor:
        typeof legacyTheme?.backgroundColor === "string"
          ? legacyTheme.backgroundColor
          : DEFAULT_APPEARANCE.pageBackgroundColor,
      primaryAccentColor:
        typeof legacyTheme?.primaryColor === "string"
          ? legacyTheme.primaryColor
          : DEFAULT_APPEARANCE.primaryAccentColor,
      secondaryAccentColor:
        typeof legacyTheme?.secondaryAccentColor === "string"
          ? legacyTheme.secondaryAccentColor
          : DEFAULT_APPEARANCE.secondaryAccentColor,
      textColor:
        typeof legacyTheme?.headingColor === "string"
          ? legacyTheme.headingColor
          : DEFAULT_APPEARANCE.textColor,
      mutedTextColor:
        typeof legacyTheme?.textColor === "string"
          ? legacyTheme.textColor
          : DEFAULT_APPEARANCE.mutedTextColor,
      buttonColor:
        typeof legacyTheme?.primaryColor === "string"
          ? legacyTheme.primaryColor
          : DEFAULT_APPEARANCE.buttonColor,
      fontFamily: legacyTheme?.fontBody === "Inter" ? "Inter" : DEFAULT_APPEARANCE.fontFamily,
    });
  }

  // 3. Migrate compatible legacy resources into Links only if Link collection is empty
  const existingLinksCount = await LinkModel.countDocuments();
  if (existingLinksCount === 0) {
    const legacyResources = await db
      .collection("resources")
      .find({ status: { $ne: "archived" } })
      .sort({ isPinned: -1, displayOrder: 1, createdAt: -1 })
      .limit(200)
      .toArray()
      .catch(() => []);

    const migratedLinks = legacyResources
      .map((item, idx) => {
        const destination = String(
          item.applicationUrl || item.officialWebsiteUrl || item.officialSourceUrl || ""
        ).trim();
        if (!/^https?:\/\//i.test(destination)) return null;
        const thumbUrl = String(item.thumbnailUrl || item.companyLogoUrl || "").trim();
        return {
          title: String(item.title || "Untitled Link").slice(0, 180),
          url: destination.slice(0, 2048),
          description: String(item.shortDescription || "").slice(0, 400),
          thumbnail: { url: /^https?:\/\//i.test(thumbUrl) ? thumbUrl : "", publicId: "" },
          buttonLabel: "",
          isActive: item.status === "published",
          isFeatured: Boolean(item.isFeatured),
          isPinned: Boolean(item.isPinned),
          displayOrder: typeof item.displayOrder === "number" ? item.displayOrder : idx,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (migratedLinks.length > 0) {
      await LinkModel.insertMany(migratedLinks);
    }
  }

  // 4. Normalize legacy social links field `isVisible` -> `isActive` non-destructively
  await SocialLinkModel.updateMany(
    { isActive: { $exists: false }, isVisible: { $exists: true } },
    [{ $set: { isActive: "$isVisible" } }]
  ).catch(() => undefined);

  // 5. Non-destructively strip localhost prefixes from stored GridFS image URLs
  const localhostPattern = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/api\/images\//i;
  const profileWithLocal = await ProfileModel.findOne({
    $or: [
      { "profileImage.url": localhostPattern },
      { "brandLogo.url": localhostPattern },
      { "coverImage.url": localhostPattern },
      { "favicon.url": localhostPattern },
    ],
  }).lean();
  if (profileWithLocal) {
    await ProfileModel.updateOne(
      { _id: profileWithLocal._id },
      {
        $set: {
          profileImage: normalizeAsset(profileWithLocal.profileImage),
          brandLogo: normalizeAsset(profileWithLocal.brandLogo),
          coverImage: normalizeAsset(profileWithLocal.coverImage),
          favicon: normalizeAsset(profileWithLocal.favicon),
        },
      }
    );
  }

  const appearanceWithLocal = await AppearanceModel.findOne({
    "backgroundImage.url": localhostPattern,
  }).lean();
  if (appearanceWithLocal) {
    await AppearanceModel.updateOne(
      { _id: appearanceWithLocal._id },
      { $set: { backgroundImage: normalizeAsset(appearanceWithLocal.backgroundImage) } }
    );
  }

  const linksWithLocal = await LinkModel.find({
    "thumbnail.url": localhostPattern,
  }).lean();
  if (linksWithLocal.length > 0) {
    await LinkModel.bulkWrite(
      linksWithLocal.map((doc) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { thumbnail: normalizeAsset(doc.thumbnail) } },
        },
      }))
    );
  }

  const socialWithLocal = await SocialLinkModel.find({
    "customImage.url": localhostPattern,
  }).lean();
  if (socialWithLocal.length > 0) {
    await SocialLinkModel.bulkWrite(
      socialWithLocal.map((doc) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { customImage: normalizeAsset(doc.customImage) } },
        },
      }))
    );
  }
}

export async function ensureDefaultSiteData(force = false): Promise<void> {
  if (initialized && !force) return;
  if (pendingInit && !force) return pendingInit;

  pendingInit = (async () => {
    try {
      await connectToDatabase();

      await ProfileModel.updateOne(
        { singletonKey: "primary" },
        { $setOnInsert: { singletonKey: "primary", ...DEFAULT_PROFILE } },
        { upsert: true }
      );

      await migrateHistoricalDataIfNeeded();

      await AppearanceModel.updateOne(
        { singletonKey: "primary" },
        { $setOnInsert: { singletonKey: "primary", ...DEFAULT_APPEARANCE } },
        { upsert: true }
      );

      initialized = true;
    } finally {
      pendingInit = null;
    }
  })();

  return pendingInit;
}

export async function getPublicLandingBundle(): Promise<PublicLandingBundle> {
  await ensureDefaultSiteData();

  const [profileDoc, appearanceDoc, linkDocs, socialDocs] = await Promise.all([
    ProfileModel.findOne({ singletonKey: "primary" }).lean(),
    AppearanceModel.findOne({ singletonKey: "primary" }).lean(),
    LinkModel.find({ isActive: true })
      .sort({ isPinned: -1, displayOrder: 1, updatedAt: -1 })
      .lean(),
    SocialLinkModel.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
  ]);

  return {
    profile: serializeProfile(profileDoc),
    links: linkDocs.map(serializeLink),
    socialLinks: socialDocs.map(serializeSocialLink),
    appearance: serializeAppearance(appearanceDoc),
  };
}
