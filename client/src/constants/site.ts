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

export const SOCIAL_PLATFORM_OPTIONS: Array<{
  value: SocialPlatformKey;
  label: string;
  icon: string;
  placeholder: string;
}> = [
  {
    value: "instagram",
    label: "Instagram",
    icon: "Instagram",
    placeholder: "https://instagram.com/shubhamupgrade",
  },
  {
    value: "youtube",
    label: "YouTube",
    icon: "Youtube",
    placeholder: "https://youtube.com/@shubhamupgrade",
  },
  {
    value: "whatsapp",
    label: "WhatsApp",
    icon: "MessageCircle",
    placeholder: "https://chat.whatsapp.com/...",
  },
  {
    value: "telegram",
    label: "Telegram",
    icon: "Send",
    placeholder: "https://t.me/shubhamupgrade",
  },
  {
    value: "linkedin",
    label: "LinkedIn",
    icon: "Linkedin",
    placeholder: "https://linkedin.com/in/...",
  },
  {
    value: "github",
    label: "GitHub",
    icon: "Github",
    placeholder: "https://github.com/...",
  },
  {
    value: "x",
    label: "X (Twitter)",
    icon: "Twitter",
    placeholder: "https://x.com/...",
  },
  {
    value: "facebook",
    label: "Facebook",
    icon: "Facebook",
    placeholder: "https://facebook.com/...",
  },
  {
    value: "threads",
    label: "Threads",
    icon: "AtSign",
    placeholder: "https://threads.net/@...",
  },
  {
    value: "reddit",
    label: "Reddit",
    icon: "MessageSquare",
    placeholder: "https://reddit.com/r/...",
  },
  {
    value: "email",
    label: "Email",
    icon: "Mail",
    placeholder: "mailto:contact@shubhamupgrade.com",
  },
  {
    value: "website",
    label: "Custom Website",
    icon: "Globe",
    placeholder: "https://shubhamupgrade.com",
  },
];

export const DEFAULT_APPEARANCE_STATE = {
  pageBackgroundColor: "#F8FAFC",
  backgroundImage: { url: "", publicId: "" },
  primaryAccentColor: "#FF6B00",
  secondaryAccentColor: "#FFF0E5",
  textColor: "#0F172A",
  mutedTextColor: "#475569",
  cardBackgroundColor: "#FFFFFF",
  buttonColor: "#FF6B00",
  buttonTextColor: "#FFFFFF",
  fontFamily: "Poppins" as const,
  cardBorderRadius: "xl" as const,
  profileImageSize: "md" as const,
  showCoverBanner: true,
  showSocialIcons: true,
  showFooter: true,
  linkLayout: "thumbnail" as const,
};
