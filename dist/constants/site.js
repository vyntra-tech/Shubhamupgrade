"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_APPEARANCE = exports.DEFAULT_PROFILE = exports.LINK_LAYOUTS = exports.PROFILE_IMAGE_SIZES = exports.BORDER_RADII = exports.FONT_FAMILIES = exports.SOCIAL_PLATFORM_META = exports.SOCIAL_PLATFORM_KEYS = void 0;
exports.SOCIAL_PLATFORM_KEYS = [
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
];
exports.SOCIAL_PLATFORM_META = {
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
exports.FONT_FAMILIES = ["Poppins", "Inter"];
exports.BORDER_RADII = ["md", "lg", "xl", "2xl", "full"];
exports.PROFILE_IMAGE_SIZES = ["sm", "md", "lg"];
exports.LINK_LAYOUTS = ["list", "thumbnail", "minimal"];
exports.DEFAULT_PROFILE = {
    name: "Shubham Upgrade",
    username: "@shubhamupgrade",
    bio: "Curated daily opportunities, learning resources, and practical AI links in one place.",
    tagline: "Discover Opportunities. Learn Skills. Upgrade Your Future.",
    contactEmail: "",
    footerText: "© 2026 Shubham Upgrade. All rights reserved.",
    websiteTitle: "Shubham Upgrade — Discover Opportunities. Learn Skills. Upgrade Your Future.",
    websiteDescription: "Official Shubham Upgrade link-in-bio hub with curated daily links, communities, and social profiles.",
    whatsappCommunityUrl: "",
};
exports.DEFAULT_APPEARANCE = {
    pageBackgroundColor: "#F8FAFC",
    backgroundImage: { url: "", publicId: "" },
    primaryAccentColor: "#FF6B00",
    secondaryAccentColor: "#FFF0E5",
    textColor: "#0F172A",
    mutedTextColor: "#475569",
    cardBackgroundColor: "#FFFFFF",
    buttonColor: "#FF6B00",
    buttonTextColor: "#FFFFFF",
    fontFamily: "Poppins",
    cardBorderRadius: "xl",
    profileImageSize: "md",
    showCoverBanner: true,
    showSocialIcons: true,
    showFooter: true,
    linkLayout: "thumbnail",
};
