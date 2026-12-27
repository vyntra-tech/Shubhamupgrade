import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  MessageCircle,
  Pin,
  Share2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { DynamicIcon } from "@/components/shared/dynamic-icon";
import { SmartImage } from "@/components/shared/smart-image";
import { resolveMediaUrl } from "@/utils/media";
import type {
  AppearanceDTO,
  LinkDTO,
  ProfileDTO,
  SocialLinkDTO,
} from "@/types";

interface LinkInBioCanvasProps {
  profile: ProfileDTO;
  links: LinkDTO[];
  socialLinks: SocialLinkDTO[];
  appearance: AppearanceDTO;
  previewMode?: boolean;
}

const RADIUS_CLASS_MAP: Record<AppearanceDTO["cardBorderRadius"], string> = {
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  "2xl": "rounded-3xl",
  full: "rounded-full",
};

const AVATAR_SIZE_MAP: Record<AppearanceDTO["profileImageSize"], string> = {
  sm: "h-20 w-20",
  md: "h-24 w-24",
  lg: "h-28 w-28",
};

export function LinkInBioCanvas({
  profile,
  links,
  socialLinks,
  appearance,
  previewMode = false,
}: LinkInBioCanvasProps) {
  const [copied, setCopied] = useState(false);

  const activeLinks = links.filter((item) => item.isActive);
  const activeSocialLinks = socialLinks.filter((item) => item.isActive);

  const whatsappUrl =
    profile.whatsappCommunityUrl ||
    activeSocialLinks.find((s) => s.platform === "whatsapp")?.url ||
    "";

  const radiusClass = RADIUS_CLASS_MAP[appearance.cardBorderRadius] || "rounded-2xl";
  const avatarSizeClass = AVATAR_SIZE_MAP[appearance.profileImageSize] || "h-24 w-24";
  const fontStyle =
    appearance.fontFamily === "Inter"
      ? '"Inter", system-ui, sans-serif'
      : '"Poppins", "Inter", system-ui, sans-serif';

  const handleShareProfile = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile.websiteTitle || profile.name,
          text: profile.tagline || profile.bio,
          url: shareUrl,
        });
        return;
      } catch {
        // user dismissed or unsupported; fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div
      className={
        previewMode
          ? "relative w-full overflow-hidden rounded-[2rem] border border-[#E2E8F0] shadow-inner"
          : "relative min-h-screen w-full"
      }
      style={{
        backgroundColor: appearance.pageBackgroundColor,
        color: appearance.textColor,
        fontFamily: fontStyle,
      }}
    >
      {appearance.backgroundImage?.url && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: `url(${resolveMediaUrl(appearance.backgroundImage.url)})`,
          }}
        />
      )}

      <div
        className={`relative mx-auto flex w-full flex-col ${
          previewMode
            ? "max-w-md px-4 py-5"
            : "min-h-screen max-w-2xl px-4 py-6 sm:px-6 sm:py-10"
        }`}
      >
        {/* Main Profile Shell Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden rounded-3xl border border-[#E2E8F0]/90 bg-white/95 shadow-sm backdrop-blur-sm"
          style={{ backgroundColor: appearance.cardBackgroundColor }}
        >
          {/* Cover Banner (hidden if disabled or not uploaded) */}
          {appearance.showCoverBanner && profile.coverImage?.url && (
            <div className="relative h-36 sm:h-48 w-full overflow-hidden bg-[#FFF0E5]">
              <img
                src={resolveMediaUrl(profile.coverImage.url)}
                alt={`${profile.name} cover`}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="px-5 pt-6 pb-7 sm:px-8">
            {/* Top Utility Row: Brand Logo (if configured) & Share Profile Button */}
            <div className="flex items-center justify-between gap-3 mb-4">
              {profile.brandLogo?.url ? (
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={resolveMediaUrl(profile.brandLogo.url)}
                    alt={`${profile.name} logo`}
                    className="h-9 w-9 rounded-xl object-contain border border-[#E2E8F0] bg-white p-1"
                  />
                  <span
                    className="truncate text-xs font-semibold uppercase tracking-wider"
                    style={{ color: appearance.primaryAccentColor }}
                  >
                    {profile.name}
                  </span>
                </div>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleShareProfile}
                aria-label="Share profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F172A] shadow-2xs transition hover:border-[#FF6B00]/50 hover:bg-[#FFF0E5]/50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" style={{ color: appearance.primaryAccentColor }} />
                    Share
                  </>
                )}
              </button>
            </div>

            {/* Centered Profile Identity */}
            <div
              className={`flex flex-col items-center text-center ${
                appearance.showCoverBanner && profile.coverImage?.url ? "-mt-14 sm:-mt-16" : ""
              }`}
            >
              <SmartImage
                src={profile.profileImage?.url}
                alt={profile.name}
                fallbackText={profile.name}
                className={`${avatarSizeClass} rounded-full object-cover border-4 border-white shadow-md`}
                fallbackClassName="rounded-full"
              />

              <div className="mt-3.5 space-y-1">
                <h1
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                  style={{ color: appearance.textColor }}
                >
                  {profile.name}
                </h1>
                {profile.username && (
                  <p
                    className="inline-block rounded-full px-3 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: appearance.secondaryAccentColor,
                      color: appearance.primaryAccentColor,
                    }}
                  >
                    {profile.username}
                  </p>
                )}
              </div>

              {profile.tagline && (
                <p
                  className="mt-2.5 text-sm font-medium"
                  style={{ color: appearance.primaryAccentColor }}
                >
                  {profile.tagline}
                </p>
              )}

              {profile.bio && (
                <p
                  className="mt-2 max-w-lg text-sm leading-relaxed"
                  style={{ color: appearance.mutedTextColor }}
                >
                  {profile.bio}
                </p>
              )}

              {/* Social Media Icons */}
              {appearance.showSocialIcons && activeSocialLinks.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  {activeSocialLinks.map((social) => (
                    <a
                      key={social._id}
                      href={social.url}
                      target={social.platform === "email" ? undefined : "_blank"}
                      rel={
                        social.platform === "email" ? undefined : "noopener noreferrer"
                      }
                      title={social.label}
                      aria-label={social.label}
                      className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-sm"
                      style={{ color: appearance.textColor }}
                    >
                      {social.customImage?.url ? (
                        <img
                          src={resolveMediaUrl(social.customImage.url)}
                          alt={social.label}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                      ) : (
                        <DynamicIcon
                          name={social.icon}
                          className="h-4.5 w-4.5 transition-colors group-hover:text-[#FF6B00]"
                        />
                      )}
                    </a>
                  ))}
                </div>
              )}

              {/* WhatsApp Community CTA Button (automatically hidden if unconfigured) */}
              {whatsappUrl && (
                <div className="mt-5 w-full max-w-sm">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
                    style={{
                      backgroundColor: appearance.buttonColor,
                      color: appearance.buttonTextColor,
                    }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Join WhatsApp Community
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Active Links List */}
        <div className="mt-5 flex-1 space-y-3">
          {activeLinks.length === 0 ? (
            <div
              className={`border border-dashed border-[#E2E8F0] p-8 text-center ${radiusClass}`}
              style={{ backgroundColor: appearance.cardBackgroundColor }}
            >
              <p className="text-sm font-medium" style={{ color: appearance.textColor }}>
                No links published yet
              </p>
              <p className="mt-1 text-xs" style={{ color: appearance.mutedTextColor }}>
                Links added and enabled in the admin dashboard will appear here automatically.
              </p>
            </div>
          ) : (
            activeLinks.map((item, idx) => {
              const isMinimal = appearance.linkLayout === "minimal";
              const isThumbnail = appearance.linkLayout === "thumbnail";

              return (
                <motion.a
                  key={item._id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.05, 0.35) }}
                  whileHover={{ y: -2 }}
                  className={`group flex items-center gap-3.5 border p-3.5 sm:p-4 shadow-xs transition-all hover:shadow-md ${radiusClass} ${
                    isMinimal ? "justify-between px-5 py-4" : ""
                  }`}
                  style={{
                    backgroundColor: appearance.cardBackgroundColor,
                    borderColor: item.isFeatured
                      ? appearance.primaryAccentColor
                      : "#E2E8F0",
                  }}
                >
                  {isThumbnail && (
                    <SmartImage
                      src={item.thumbnail?.url}
                      alt={item.title}
                      fallbackText={item.title}
                      className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl object-cover border border-[#E2E8F0]"
                    />
                  )}

                  {appearance.linkLayout === "list" && item.thumbnail?.url && (
                    <SmartImage
                      src={item.thumbnail.url}
                      alt={item.title}
                      fallbackText={item.title}
                      className="h-10 w-10 rounded-lg object-cover border border-[#E2E8F0]"
                    />
                  )}

                  <div className={`min-w-0 flex-1 ${isMinimal ? "text-center" : ""}`}>
                    <div
                      className={`flex flex-wrap items-center gap-1.5 ${
                        isMinimal ? "justify-center" : ""
                      }`}
                    >
                      <span
                        className="text-sm sm:text-base font-semibold leading-snug break-words"
                        style={{ color: appearance.textColor }}
                      >
                        {item.title}
                      </span>
                      {item.isPinned && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: appearance.secondaryAccentColor,
                            color: appearance.primaryAccentColor,
                          }}
                        >
                          <Pin className="h-2.5 w-2.5" />
                          Pinned
                        </span>
                      )}
                      {item.isFeatured && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: appearance.primaryAccentColor,
                            color: appearance.buttonTextColor,
                          }}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          Featured
                        </span>
                      )}
                    </div>

                    {!isMinimal && item.description && (
                      <p
                        className="mt-1 text-xs sm:text-sm line-clamp-2"
                        style={{ color: appearance.mutedTextColor }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  {!isMinimal && (
                    <div className="shrink-0">
                      {item.buttonLabel ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition group-hover:opacity-90"
                          style={{
                            backgroundColor: appearance.buttonColor,
                            color: appearance.buttonTextColor,
                          }}
                        >
                          {item.buttonLabel}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
                          style={{
                            backgroundColor: appearance.secondaryAccentColor,
                            color: appearance.primaryAccentColor,
                          }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  )}
                </motion.a>
              );
            })
          )}
        </div>

        {/* Dynamic Footer */}
        {appearance.showFooter && (profile.footerText || profile.contactEmail) && (
          <footer
            className="mt-8 pt-5 border-t border-[#E2E8F0]/70 text-center text-xs space-y-1.5"
            style={{ color: appearance.mutedTextColor }}
          >
            {profile.footerText && <p>{profile.footerText}</p>}
            {profile.contactEmail && (
              <p>
                Contact:{" "}
                <a
                  href={`mailto:${profile.contactEmail}`}
                  className="font-medium underline"
                  style={{ color: appearance.primaryAccentColor }}
                >
                  {profile.contactEmail}
                </a>
              </p>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
