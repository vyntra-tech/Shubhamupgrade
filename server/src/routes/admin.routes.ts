import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import {
  createAdminLink,
  createAdminSocialLink,
  deleteAdminLink,
  deleteAdminSocialLink,
  deleteUploadedImage,
  duplicateAdminLink,
  getAdminAccount,
  getAdminAppearance,
  getAdminDashboard,
  getAdminProfile,
  listAdminLinks,
  listAdminSocialLinks,
  reorderAdminLinks,
  reorderAdminSocialLinks,
  resetAdminAppearance,
  updateAdminAccount,
  updateAdminAppearance,
  updateAdminLink,
  updateAdminProfile,
  updateAdminSocialLink,
  uploadImage,
} from "../controllers/admin.controller.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "../services/imageStorage.service.js";
import { sendError } from "../utils/apiResponse.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new Error("Invalid file type. Allowed formats: JPEG, PNG, and WebP."));
      return;
    }
    cb(null, true);
  },
});

function handleSingleImageUpload(req: Request, res: Response, next: NextFunction) {
  upload.single("file")(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      const msg =
        err.code === "LIMIT_FILE_SIZE"
          ? "File size exceeds 5 MB limit."
          : err.message || "File upload error.";
      sendError(res, msg, 400);
      return;
    }
    sendError(
      res,
      err instanceof Error ? err.message : "Invalid multipart image upload.",
      400
    );
  });
}

router.use(requireAdmin);

router.get("/dashboard", asyncHandler(getAdminDashboard));

router.get("/links", asyncHandler(listAdminLinks));
router.post("/links", asyncHandler(createAdminLink));
router.patch("/links/reorder", asyncHandler(reorderAdminLinks));
router.patch("/links/:id", asyncHandler(updateAdminLink));
router.delete("/links/:id", asyncHandler(deleteAdminLink));
router.post("/links/:id/duplicate", asyncHandler(duplicateAdminLink));

router.get("/profile", asyncHandler(getAdminProfile));
router.put("/profile", asyncHandler(updateAdminProfile));

router.get("/social-links", asyncHandler(listAdminSocialLinks));
router.post("/social-links", asyncHandler(createAdminSocialLink));
router.patch("/social-links/reorder", asyncHandler(reorderAdminSocialLinks));
router.patch("/social-links/:id", asyncHandler(updateAdminSocialLink));
router.delete("/social-links/:id", asyncHandler(deleteAdminSocialLink));

router.get("/appearance", asyncHandler(getAdminAppearance));
router.put("/appearance", asyncHandler(updateAdminAppearance));
router.post("/appearance/reset", asyncHandler(resetAdminAppearance));

router.get("/account", asyncHandler(getAdminAccount));
router.put("/account", asyncHandler(updateAdminAccount));

router.post("/uploads", handleSingleImageUpload, asyncHandler(uploadImage));
router.delete("/uploads/:id", asyncHandler(deleteUploadedImage));
router.delete("/uploads", asyncHandler(deleteUploadedImage));

export default router;
