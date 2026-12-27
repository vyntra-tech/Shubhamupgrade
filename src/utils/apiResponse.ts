import type { Response } from "express";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function sendSuccess<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function sendError(
  res: Response,
  message: string,
  status = 400,
  details?: unknown
) {
  return res.status(status).json({
    success: false,
    error: message,
    ...(details ? { details } : {}),
  });
}

export function parsePositiveInt(
  value: unknown,
  fallback: number,
  max = 100
): number {
  if (typeof value !== "string" && typeof value !== "number") return fallback;
  const n = Number.parseInt(String(value), 10);
  if (Number.isNaN(n) || n < 1) return fallback;
  return Math.min(n, max);
}
