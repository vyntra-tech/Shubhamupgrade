import type { NextFunction, Request, Response } from "express";
import { checkRateLimit, getClientIp } from "../utils/security.js";
import { sendError } from "../utils/apiResponse.js";

export function createRateLimiter(options: {
  prefix: string;
  limit: number;
  windowMs: number;
  message?: string;
}) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const result = checkRateLimit(`${options.prefix}:${ip}`, options.limit, options.windowMs);
    res.setHeader("X-RateLimit-Remaining", String(result.remaining));
    if (!result.allowed) {
      sendError(
        res,
        options.message || "Too many requests. Please try again later.",
        429
      );
      return;
    }
    next();
  };
}
