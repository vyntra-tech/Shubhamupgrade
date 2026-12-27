import crypto from "node:crypto";
import type { Request } from "express";
import { env } from "../config/env.js";

export function isSafeExternalUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafeSocialUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase().startsWith("mailto:")) {
    const emailPart = trimmed.slice(7).trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailPart);
  }
  return isSafeExternalUrl(trimmed);
}

export function isSafeImageUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (/^\/api\/images\/[a-f0-9]{24}$/i.test(trimmed)) {
    return true;
  }
  return isSafeExternalUrl(trimmed);
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function sanitizeMongoInput<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map(sanitizeMongoInput) as unknown as T;
  }
  if (input && typeof input === "object" && !(input instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      clean[key] = sanitizeMongoInput(val);
    }
    return clean as T;
  }
  return input;
}

export function createPrivacyVisitorHash(ip: string, userAgent: string): string {
  const dayKey = new Date().toISOString().slice(0, 10);
  return crypto
    .createHash("sha256")
    .update(`${dayKey}:${env.AUTH_SECRET}:${ip}:${userAgent}`)
    .digest("hex")
    .slice(0, 24);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  if (rateLimitStore.size > 5000) {
    for (const [k, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(k);
      }
    }
  }

  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    rateLimitStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
