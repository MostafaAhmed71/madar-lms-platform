import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import {
  requestSubscription,
  mySubscription,
  requestCoursePurchase,
} from "../controllers/subscription.controller";

const router = Router();

router.use(authMiddleware);

router.get("/me", mySubscription);
router.post("/request", requestSubscription);
router.post("/courses/:courseId/request", requestCoursePurchase);

export default router;
