import { Router } from "express";
import { adminLogin, getSession, logout } from "../controllers/auth.controller.js";
import { attachSession } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

const router = Router();

const authRateLimiter = createRateLimiter({
  prefix: "auth",
  limit: 30,
  windowMs: 15 * 60 * 1000,
  message: "Too many authentication requests. Please wait before retrying.",
});

router.get("/session", attachSession, asyncHandler(getSession));
router.post("/admin/login", authRateLimiter, asyncHandler(adminLogin));
router.post("/logout", asyncHandler(logout));

export default router;
