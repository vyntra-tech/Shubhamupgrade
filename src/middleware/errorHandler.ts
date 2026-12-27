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

  if (
    err &&
    typeof err === "object" &&
    "name" in err &&
    ((err as { name?: string }).name === "MongooseServerSelectionError" ||
      ((err as { name?: string }).name === "MongoServerError" &&
        (err as { code?: number }).code === 8000))
  ) {
    return sendError(res, "Database service unavailable. Please check database credentials and connectivity.", 503);
  }

  console.error("Unhandled Express error:", err);
  return sendError(res, "Internal server error.", 500);
}
