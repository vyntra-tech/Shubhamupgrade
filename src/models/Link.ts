import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ImageAssetDTO } from "../types/index.js";

export interface ILink extends Document {
  title: string;
  url: string;
  description: string;
  thumbnail: ImageAssetDTO;
  buttonLabel: string;
  isActive: boolean;
  isFeatured: boolean;
  isPinned: boolean;
  displayOrder: number;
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

const LinkSchema = new Schema<ILink>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    description: { type: String, trim: true, default: "", maxlength: 400 },
    thumbnail: { type: ImageAssetSchema, default: () => ({ url: "", publicId: "" }) },
    buttonLabel: { type: String, trim: true, default: "", maxlength: 60 },
    isActive: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isPinned: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

LinkSchema.index({ isActive: 1, isPinned: -1, displayOrder: 1, updatedAt: -1 });

export const LinkModel: Model<ILink> =
  mongoose.models.Link || mongoose.model<ILink>("Link", LinkSchema);
