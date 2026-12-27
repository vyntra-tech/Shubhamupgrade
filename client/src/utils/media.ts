import { CLIENT_ENV } from "@/config/env";

/**
 * Resolves relative API image paths (e.g. /api/images/:id) against the
 * configured API origin in production while keeping full external URLs
 * (including preserved legacy Cloudinary URLs) untouched.
 */
export function resolveMediaUrl(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/api/")) {
    const base = CLIENT_ENV.apiBaseUrl.trim();
    if (/^https?:\/\//i.test(base)) {
      try {
        const origin = new URL(base).origin;
        return `${origin}${trimmed}`;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  return trimmed;
}
