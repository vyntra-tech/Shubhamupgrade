import mongoose, { Schema, type Document, type Model } from "mongoose";
import { SOCIAL_PLATFORM_KEYS, type SocialPlatformKey } from "../constants/site.js";
import type { ImageAssetDTO } from "../types/index.js";

export interface ISocialLink extends Document {
  platform: SocialPlatformKey;
  label: string;
  url: string;
  icon: string;
  customImage: ImageAssetDTO;
  isActive: boolean;
  displayOrder: number;
  isVisible?: boolean;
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

const SocialLinkSchema = new Schema<ISocialLink>(
  {
    platform: {
      type: String,
      required: true,
      enum: SOCIAL_PLATFORM_KEYS,
      default: "website",
      lowercase: true,
      trim: true,
    },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    icon: { type: String, required: true, trim: true, default: "Globe" },
    customImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true, strict: false }
);

SocialLinkSchema.index({ isActive: 1, displayOrder: 1 });

export const SocialLinkModel: Model<ISocialLink> =
  mongoose.models.SocialLink || mongoose.model<ISocialLink>("SocialLink", SocialLinkSchema);
