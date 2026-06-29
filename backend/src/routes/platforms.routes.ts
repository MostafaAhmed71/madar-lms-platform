import { Router } from "express";
import {
  listPlatforms,
  getPlatform,
  submitPlatformRequest,
} from "../controllers/platforms.controller";

const router = Router();

router.get("/", listPlatforms);
router.get("/:id", getPlatform);
router.post("/:id/request", submitPlatformRequest);

export default router;
