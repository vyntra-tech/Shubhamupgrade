import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { connectToDatabase } from "../config/db.js";
import { ActivityLogModel, AdminModel } from "../models/index.js";
import { adminLoginSchema } from "../validators/auth.js";
import { checkRateLimit, getClientIp } from "../utils/security.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import {
  clearSessionCookie,
  setSessionCookie,
  signSessionToken,
  type AuthenticatedRequest,
} from "../middleware/auth.js";

export async function adminLogin(req: Request, res: Response) {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Email and password are required.", 400, parsed.error.flatten());
  }

  const { email, password } = parsed.data;
  const rate = checkRateLimit(
    `admin-login:${email}:${getClientIp(req)}`,
    10,
    15 * 60 * 1000
  );
  if (!rate.allowed) {
    return sendError(
      res,
      "Too many login attempts. Please wait 15 minutes and try again.",
      429
    );
  }

  await connectToDatabase();
  const admin = await AdminModel.findOne({ email });
  if (!admin || !admin.isActive) {
    return sendError(res, "Invalid administrator email or password.", 401);
  }

  if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
    return sendError(
      res,
      "Account temporarily locked due to repeated failed attempts. Try again later.",
      423
    );
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    const attempts = (admin.failedLoginAttempts || 0) + 1;
    const update: Record<string, unknown> = { failedLoginAttempts: attempts };
    if (attempts >= 5) {
      update.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      update.failedLoginAttempts = 0;
    }
    await AdminModel.updateOne({ _id: admin._id }, { $set: update });
    return sendError(res, "Invalid administrator email or password.", 401);
  }

  await AdminModel.updateOne(
    { _id: admin._id },
    {
      $set: {
        failedLoginAttempts: 0,
        lockUntil: null,
        lastLoginAt: new Date(),
      },
    }
  );

  await ActivityLogModel.create({
    adminId: admin._id,
    adminEmail: admin.email,
    action: "LOGIN",
    entityType: "Admin",
    entityId: String(admin._id),
    summary: `Admin signed in (${admin.email})`,
  });

  const actor = {
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role,
    accountType: "admin" as const,
  };

  const token = signSessionToken(actor);
  setSessionCookie(res, token);

  return sendSuccess(res, { user: actor });
}

export async function getSession(req: AuthenticatedRequest, res: Response) {
  return sendSuccess(res, {
    user: req.actor || null,
  });
}

export async function logout(_req: Request, res: Response) {
  clearSessionCookie(res);
  return sendSuccess(res, { loggedOut: true });
}
