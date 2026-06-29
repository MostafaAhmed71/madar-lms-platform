import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import {
  getExam,
  checkExamAccess,
  submitExam,
  getExamResult,
} from "../controllers/exam.controller";

const router = Router();

router.use(authMiddleware);

router.get("/:id", getExam);
router.get("/:id/result", getExamResult);
router.post("/:id/check-access", checkExamAccess);
router.post("/:id/submit", submitExam);

export default router;
