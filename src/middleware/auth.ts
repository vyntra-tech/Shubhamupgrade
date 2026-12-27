import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { connectToDatabase } from "../config/db.js";
import { ActivityLogModel, AdminModel } from "../models/index.js";
import type { SessionActor } from "../types/index.js";
import { sendError } from "../utils/apiResponse.js";

export const SESSION_COOKIE_NAME =
  env.NODE_ENV === "production" ? "__Secure-su_session" : "su_session";

export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface AuthenticatedRequest extends Request {
  actor?: SessionActor;
}

export function signSessionToken(actor: SessionActor): string {
  return jwt.sign(actor, env.AUTH_SECRET, {
    expiresIn: SESSION_TTL_SECONDS,
    issuer: "shubham-upgrade-api",
  });
}

export function verifySessionToken(token: string): SessionActor | null {
  try {
    const decoded = jwt.verify(token, env.AUTH_SECRET, {
      issuer: "shubham-upgrade-api",
    }) as SessionActor;
    if (!decoded?.id || !decoded?.accountType) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
}

export function extractTokenFromRequest(req: Request): string | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === "string" && cookieToken) {
    return cookieToken;
  }
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function attachSession(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractTokenFromRequest(req);
  if (token) {
    const actor = verifySessionToken(token);
    if (actor) req.actor = actor;
  }
  next();
}

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromRequest(req);
    const actor = token ? verifySessionToken(token) : null;

    if (!actor || actor.accountType !== "admin") {
      sendError(res, "Unauthorized. Admin session required.", 401);
      return;
    }

    if (actor.role !== "admin" && actor.role !== "super_admin") {
      sendError(res, "Forbidden. Insufficient administrator privileges.", 403);
      return;
    }

    await connectToDatabase();
    const admin = await AdminModel.findById(actor.id)
      .select("_id email name role isActive")
      .lean();

    if (!admin || !admin.isActive) {
      clearSessionCookie(res);
      sendError(res, "Unauthorized. Administrator account inactive.", 401);
      return;
    }

    req.actor = {
      id: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
      accountType: "admin",
    };

    next();
  } catch (err) {
    next(err);
  }
}

export async function logAdminActivity(params: {
  admin: SessionActor;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await connectToDatabase();
    await ActivityLogModel.create({
      adminId: params.admin.id,
      adminEmail: params.admin.email,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId || "",
      summary: params.summary,
      metadata: params.metadata || {},
    });
  } catch (err) {
    console.error("Failed to record admin activity log:", err);
  }
}
