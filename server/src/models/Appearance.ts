import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  BORDER_RADII,
  DEFAULT_APPEARANCE,
  FONT_FAMILIES,
  LINK_LAYOUTS,
  PROFILE_IMAGE_SIZES,
} from "../constants/site.js";
import type { ImageAssetDTO } from "../types/index.js";

export interface IAppearance extends Document {
  singletonKey: string;
  pageBackgroundColor: string;
  backgroundImage: ImageAssetDTO;
  primaryAccentColor: string;
  secondaryAccentColor: string;
  textColor: string;
  mutedTextColor: string;
  cardBackgroundColor: string;
  buttonColor: string;
  buttonTextColor: string;
  fontFamily: (typeof FONT_FAMILIES)[number];
  cardBorderRadius: (typeof BORDER_RADII)[number];
  profileImageSize: (typeof PROFILE_IMAGE_SIZES)[number];
  showCoverBanner: boolean;
  showSocialIcons: boolean;
  showFooter: boolean;
  linkLayout: (typeof LINK_LAYOUTS)[number];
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

const AppearanceSchema = new Schema<IAppearance>(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    pageBackgroundColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.pageBackgroundColor,
    },
    backgroundImage: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    primaryAccentColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.primaryAccentColor,
    },
    secondaryAccentColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.secondaryAccentColor,
    },
    textColor: { type: String, trim: true, default: DEFAULT_APPEARANCE.textColor },
    mutedTextColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.mutedTextColor,
    },
    cardBackgroundColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.cardBackgroundColor,
    },
    buttonColor: { type: String, trim: true, default: DEFAULT_APPEARANCE.buttonColor },
    buttonTextColor: {
      type: String,
      trim: true,
      default: DEFAULT_APPEARANCE.buttonTextColor,
    },
    fontFamily: {
      type: String,
      enum: FONT_FAMILIES,
      default: DEFAULT_APPEARANCE.fontFamily,
    },
    cardBorderRadius: {
      type: String,
      enum: BORDER_RADII,
      default: DEFAULT_APPEARANCE.cardBorderRadius,
    },
    profileImageSize: {
      type: String,
      enum: PROFILE_IMAGE_SIZES,
      default: DEFAULT_APPEARANCE.profileImageSize,
    },
    showCoverBanner: { type: Boolean, default: DEFAULT_APPEARANCE.showCoverBanner },
    showSocialIcons: { type: Boolean, default: DEFAULT_APPEARANCE.showSocialIcons },
    showFooter: { type: Boolean, default: DEFAULT_APPEARANCE.showFooter },
    linkLayout: {
      type: String,
      enum: LINK_LAYOUTS,
      default: DEFAULT_APPEARANCE.linkLayout,
    },
  },
  { timestamps: true }
);

export const AppearanceModel: Model<IAppearance> =
  mongoose.models.Appearance ||
  mongoose.model<IAppearance>("Appearance", AppearanceSchema);
