import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import { handleUpload, uploadMiddleware } from "../controllers/upload.controller";

const router = Router();

router.post(
  "/",
  authMiddleware,
  requireRole("TEACHER", "ADMIN"),
  uploadMiddleware,
  handleUpload
);

export default router;
