import type {
  BORDER_RADII,
  FONT_FAMILIES,
  LINK_LAYOUTS,
  PROFILE_IMAGE_SIZES,
  SocialPlatformKey,
} from "../constants/site.js";

export interface SessionActor {
  id: string;
  email: string;
  name: string;
  role: string;
  accountType: "admin";
}

export interface ImageAssetDTO {
  url: string;
  publicId: string;
}

export interface ProfileDTO {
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
}

export interface LinkDTO {
  _id: string;
  title: string;
  url: string;
  description: string;
  thumbnail: ImageAssetDTO;
  buttonLabel: string;
  isActive: boolean;
  isFeatured: boolean;
  isPinned: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialLinkDTO {
  _id: string;
  platform: SocialPlatformKey;
  label: string;
  url: string;
  icon: string;
  customImage: ImageAssetDTO;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AppearanceDTO {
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
}

export interface PublicLandingBundle {
  profile: ProfileDTO;
  links: LinkDTO[];
  socialLinks: SocialLinkDTO[];
  appearance: AppearanceDTO;
}
