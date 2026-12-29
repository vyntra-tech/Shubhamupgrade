import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { sendError } from "../utils/apiResponse.js";

export type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

export function asyncHandler(fn: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(_req: Request, res: Response) {
  return sendError(res, "API endpoint not found.", 404);
}

function isDatabaseUnavailableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { name?: string; code?: number; message?: string };
  const dbErrorNames = new Set([
    "MongooseServerSelectionError",
    "MongoServerSelectionError",
    "MongoNetworkError",
    "MongoNetworkTimeoutError",
    "MongoAuthenticationError",
  ]);
  if (record.name && dbErrorNames.has(record.name)) return true;
  if (
    record.name === "MongoServerError" &&
    (record.code === 8000 || record.code === 18 || record.code === 13)
  ) {
    return true;
  }
  if (
    typeof record.message === "string" &&
    /MONGODB_URI is not configured|bad auth|authentication failed/i.test(record.message)
  ) {
    return true;
  }
  return false;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return sendError(res, "Validation failed", 400, err.flatten());
  }

  if (err && typeof err === "object" && "code" in err && (err as { code?: number }).code === 11000) {
    return sendError(res, "A record with this unique identifier already exists.", 409);
  }

  if (
    err &&
    typeof err === "object" &&
    "name" in err &&
    (err as { name?: string }).name === "MulterError"
  ) {
    return sendError(res, (err as { message?: string }).message || "File upload error", 400);
  }

  if (isDatabaseUnavailableError(err)) {
    console.error(
      "[Database Unavailable]",
      err instanceof Error ? err.message : err
    );
    return sendError(
      res,
      "Database service unavailable. Please check database credentials and connectivity.",
      503
    );
  }

  console.error("Unhandled Express error:", err);
  return sendError(res, "Internal server error.", 500);
}
