export const CLIENT_ENV = {
  appName: import.meta.env.VITE_APP_NAME || "Shubham Upgrade",
  appUrl: import.meta.env.VITE_APP_URL || "http://localhost:5173",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
} as const;
