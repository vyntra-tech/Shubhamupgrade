export const SOCIAL_PLATFORM_KEYS = [
  "instagram",
  "youtube",
  "whatsapp",
  "telegram",
  "linkedin",
  "github",
  "x",
  "facebook",
  "threads",
  "reddit",
  "email",
  "website",
] as const;

export type SocialPlatformKey = (typeof SOCIAL_PLATFORM_KEYS)[number];

export const SOCIAL_PLATFORM_META: Record<
  SocialPlatformKey,
  { label: string; icon: string; placeholder: string }
> = {
  instagram: {
    label: "Instagram",
    icon: "Instagram",
    placeholder: "https://instagram.com/shubhamupgrade",
  },
  youtube: {
    label: "YouTube",
    icon: "Youtube",
    placeholder: "https://youtube.com/@shubhamupgrade",
  },
  whatsapp: {
    label: "WhatsApp Community",
    icon: "MessageCircle",
    placeholder: "https://chat.whatsapp.com/...",
  },
  telegram: {
    label: "Telegram",
    icon: "Send",
    placeholder: "https://t.me/shubhamupgrade",
  },
  linkedin: {
    label: "LinkedIn",
    icon: "Linkedin",
    placeholder: "https://linkedin.com/in/...",
  },
  github: {
    label: "GitHub",
    icon: "Github",
    placeholder: "https://github.com/...",
  },
  x: {
    label: "X (Twitter)",
    icon: "Twitter",
    placeholder: "https://x.com/...",
  },
  facebook: {
    label: "Facebook",
    icon: "Facebook",
    placeholder: "https://facebook.com/...",
  },
  threads: {
    label: "Threads",
    icon: "AtSign",
    placeholder: "https://threads.net/@...",
  },
  reddit: {
    label: "Reddit",
    icon: "MessageSquare",
    placeholder: "https://reddit.com/r/...",
  },
  email: {
    label: "Email",
    icon: "Mail",
    placeholder: "mailto:contact@shubhamupgrade.com",
  },
  website: {
    label: "Website",
    icon: "Globe",
    placeholder: "https://shubhamupgrade.com",
  },
};

export const FONT_FAMILIES = ["Poppins", "Inter"] as const;
export const BORDER_RADII = ["md", "lg", "xl", "2xl", "full"] as const;
export const PROFILE_IMAGE_SIZES = ["sm", "md", "lg"] as const;
export const LINK_LAYOUTS = ["list", "thumbnail", "minimal"] as const;

export const DEFAULT_PROFILE = {
  name: "Shubham Upgrade",
  username: "@shubhamupgrade",
  bio: "Curated daily opportunities, learning resources, and practical AI links in one place.",
  tagline: "Discover Opportunities. Learn Skills. Upgrade Your Future.",
  contactEmail: "",
  footerText: "© 2026 Shubham Upgrade. All rights reserved.",
  websiteTitle: "Shubham Upgrade — Discover Opportunities. Learn Skills. Upgrade Your Future.",
  websiteDescription:
    "Official Shubham Upgrade link-in-bio hub with curated daily links, communities, and social profiles.",
  whatsappCommunityUrl: "",
};

export const DEFAULT_APPEARANCE = {
  pageBackgroundColor: "#F8FAFC",
  backgroundImage: { url: "", publicId: "" },
  primaryAccentColor: "#FF6B00",
  secondaryAccentColor: "#FFF0E5",
  textColor: "#0F172A",
  mutedTextColor: "#475569",
  cardBackgroundColor: "#FFFFFF",
  buttonColor: "#FF6B00",
  buttonTextColor: "#FFFFFF",
  fontFamily: "Poppins" as (typeof FONT_FAMILIES)[number],
  cardBorderRadius: "xl" as (typeof BORDER_RADII)[number],
  profileImageSize: "md" as (typeof PROFILE_IMAGE_SIZES)[number],
  showCoverBanner: true,
  showSocialIcons: true,
  showFooter: true,
  linkLayout: "thumbnail" as (typeof LINK_LAYOUTS)[number],
};
