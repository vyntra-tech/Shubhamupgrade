import { CLIENT_ENV } from "@/config/env";

const LOCALHOST_IMAGE_REGEX =
  /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/api\/images\/[a-f0-9]{24})$/i;

/**
 * Resolves stored image paths safely for both local dev and Vercel/Render production:
 * - Converts any legacy localhost GridFS URLs into proxy-compatible `/api/images/:id`
 * - Resolves `/api/images/:id` against `VITE_API_BASE_URL` origin when using cross-origin API
 * - Preserves external HTTPS URLs (including legacy Cloudinary assets)
 */
export function resolveMediaUrl(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  let normalized = rawUrl.trim();
  if (!normalized) return "";

  const localMatch = normalized.match(LOCALHOST_IMAGE_REGEX);
  if (localMatch?.[1]) {
    normalized = localMatch[1];
  }

  if (normalized.startsWith("/api/")) {
    const base = CLIENT_ENV.apiBaseUrl.trim();
    if (/^https?:\/\//i.test(base)) {
      try {
        const origin = new URL(base).origin;
        return `${origin}${normalized}`;
      } catch {
        return normalized;
      }
    }
    return normalized;
  }

  return normalized;
}
