import mongoose, { Schema, type Document, type Model } from "mongoose";
import { DEFAULT_PROFILE } from "../constants/site.js";
import type { ImageAssetDTO } from "../types/index.js";

export interface IProfile extends Document {
  singletonKey: string;
  name: string;
  username: string;
  bio: string;
  tagline: string;
  profileImage: ImageAssetDTO;
  brandLogo: ImageAssetDTO;
  coverImage: ImageAssetDTO;
  favicon: ImageAssetDTO;
  contactEmail: string;
  footerText: string;
  websiteTitle: string;
  websiteDescription: string;
  whatsappCommunityUrl: string;
  // Legacy optional fields preserved in schema read compatibility
  brandName?: string;
  profileImageUrl?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  whatsappUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ImageAssetSchema = new Schema<ImageAssetDTO>(
  {
    url: { type: String, trim: true, default: "" },
    publicId: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const ProfileSchema = new Schema<IProfile>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    name: { type: String, required: true, trim: true, default: DEFAULT_PROFILE.name },
    username: { type: String, required: true, trim: true, default: DEFAULT_PROFILE.username },
    bio: { type: String, trim: true, default: DEFAULT_PROFILE.bio },
    tagline: { type: String, trim: true, default: DEFAULT_PROFILE.tagline },
    profileImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    brandLogo: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    coverImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    favicon: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    contactEmail: { type: String, trim: true, default: "" },
    footerText: { type: String, trim: true, default: DEFAULT_PROFILE.footerText },
    websiteTitle: { type: String, trim: true, default: DEFAULT_PROFILE.websiteTitle },
    websiteDescription: {
      type: String,
      trim: true,
      default: DEFAULT_PROFILE.websiteDescription,
    },
    whatsappCommunityUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true, strict: false }
);

export const ProfileModel: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);
