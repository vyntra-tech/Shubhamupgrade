import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

if (process.env.NODE_ENV !== "production") {
  const candidatePaths = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "../.env"),
    path.resolve(process.cwd(), "../.env.local"),
  ];

  for (const envPath of candidatePaths) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, override: false });
    }
  }
}

const isProduction = process.env.NODE_ENV === "production";
const DEFAULT_FRONTEND_URL = isProduction
  ? "https://shubhamupgrade.vercel.app"
  : "http://localhost:5173";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z.string().trim().default(DEFAULT_FRONTEND_URL),
  PUBLIC_SITE_URL: z.string().trim().default(DEFAULT_FRONTEND_URL),
  MONGODB_URI: z.string().trim().min(1, "MONGODB_URI is required"),
  AUTH_SECRET: z
    .string()
    .trim()
    .min(16, "AUTH_SECRET must be at least 16 characters")
    .default(
      process.env.NODE_ENV === "test"
        ? "test-only-auth-secret-minimum-32-chars"
        : ""
    ),
});

const parsed = envSchema.safeParse({
  ...process.env,
  CLIENT_URL: (process.env.CLIENT_URL || DEFAULT_FRONTEND_URL).trim(),
  PUBLIC_SITE_URL: (
    process.env.PUBLIC_SITE_URL ||
    process.env.CLIENT_URL ||
    DEFAULT_FRONTEND_URL
  ).trim(),
  MONGODB_URI: (process.env.MONGODB_URI || "").trim(),
});

if (!parsed.success && process.env.NODE_ENV !== "test") {
  console.error("Invalid server environment configuration:", parsed.error.flatten().fieldErrors);
  throw new Error("Server startup aborted due to invalid environment variables.");
}

export const env = parsed.success
  ? parsed.data
  : ({
      NODE_ENV: "test",
      PORT: 5000,
      CLIENT_URL: DEFAULT_FRONTEND_URL,
      PUBLIC_SITE_URL: DEFAULT_FRONTEND_URL,
      MONGODB_URI: (process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/shubham_upgrade_test").trim(),
      AUTH_SECRET: (process.env.AUTH_SECRET || "test-only-auth-secret-minimum-32-chars").trim(),
    } as z.infer<typeof envSchema>);
