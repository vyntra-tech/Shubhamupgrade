const PROD_APP_URL = "https://shubhamupgrade.vercel.app";

function normalizeApiBaseUrl(raw?: string): string {
  const trimmed = (raw || "/api").trim();
  if (!trimmed) return "/api";
  return trimmed.endsWith("/") && trimmed.length > 1
    ? trimmed.slice(0, -1)
    : trimmed;
}

const defaultAppUrl = import.meta.env.PROD
  ? typeof window !== "undefined"
    ? window.location.origin
    : PROD_APP_URL
  : "http://localhost:5173";

export const CLIENT_ENV = {
  appName: import.meta.env.VITE_APP_NAME || "Shubham Upgrade",
  appUrl: import.meta.env.VITE_APP_URL || defaultAppUrl,
  apiBaseUrl: normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
} as const;
