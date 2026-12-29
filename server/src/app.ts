import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import apiRouter from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { sendError } from "./utils/apiResponse.js";
import { sanitizeMongoInput } from "./utils/security.js";

const OFFICIAL_VERCEL_ORIGIN = "https://shubhamupgrade.vercel.app";

function buildAllowedOrigins(): Set<string> {
  const origins = env.CLIENT_URL.split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (env.NODE_ENV === "production") {
    origins.push(OFFICIAL_VERCEL_ORIGIN);
  }

  return new Set(origins);
}

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  const allowedOrigins = buildAllowedOrigins();

  const isOriginAllowed = (rawOrigin: string): boolean => {
    const origin = rawOrigin.replace(/\/+$/, "");
    if (allowedOrigins.has(origin)) return true;
    if (env.NODE_ENV !== "production") {
      return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    }
    return false;
  };

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || isOriginAllowed(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      exposedHeaders: ["ETag"],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Verify Origin on mutating browser requests to preserve CSRF defense
  app.use((req, res, next) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
      typeof req.headers.origin === "string" &&
      req.headers.origin
    ) {
      if (!isOriginAllowed(req.headers.origin)) {
        sendError(res, "Cross-origin state-changing request forbidden.", 403);
        return;
      }
    }
    next();
  });

  app.use((req, _res, next) => {
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeMongoInput(req.body);
    }
    next();
  });

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "Shubham Upgrade API",
      health: "/api/health",
    });
  });

  app.use("/api", apiRouter);

  app.use("/api/*", notFoundHandler);
  app.use(errorHandler);

  return app;
}
