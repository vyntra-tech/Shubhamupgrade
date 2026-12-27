import type { SocialPlatformKey } from "@/constants/site";

export interface SessionUserDTO {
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
  fontFamily: "Poppins" | "Inter";
  cardBorderRadius: "md" | "lg" | "xl" | "2xl" | "full";
  profileImageSize: "sm" | "md" | "lg";
  showCoverBanner: boolean;
  showSocialIcons: boolean;
  showFooter: boolean;
  linkLayout: "list" | "thumbnail" | "minimal";
}

export interface PublicLandingBundle {
  profile: ProfileDTO;
  links: LinkDTO[];
  socialLinks: SocialLinkDTO[];
  appearance: AppearanceDTO;
}

export interface AdminDashboardData {
  stats: {
    totalLinks: number;
    activeLinks: number;
    hiddenLinks: number;
    pinnedLinks: number;
    featuredLinks: number;
    socialLinksCount: number;
  };
  recentLinks: LinkDTO[];
  recentActivity: Array<{
    _id: string;
    action: string;
    entityType: string;
    summary: string;
    adminEmail: string;
    createdAt: string;
  }>;
}
