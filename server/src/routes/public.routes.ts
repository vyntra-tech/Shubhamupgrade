import { Router } from "express";
import {
  getAppearance,
  getLanding,
  getLinks,
  getProfile,
  getSocialLinks,
  healthCheck,
  servePublicImage,
} from "../controllers/public.controller.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = Router();

router.get("/health", asyncHandler(healthCheck));
router.get("/landing", asyncHandler(getLanding));
router.get("/profile", asyncHandler(getProfile));
router.get("/links", asyncHandler(getLinks));
router.get("/social-links", asyncHandler(getSocialLinks));
router.get("/appearance", asyncHandler(getAppearance));
router.get("/images/:id", asyncHandler(servePublicImage));

export default router;
