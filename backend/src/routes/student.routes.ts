import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import {
  studentDashboard,
  studentCourses,
  getStudentCourse,
  getStudentLesson,
  completeLesson,
  getCertificates,
  getReferral,
  enrollFreeCourse,
} from "../controllers/student.controller";

const router = Router();

router.use(authMiddleware, requireRole("STUDENT", "TEACHER", "ADMIN"));

router.get("/dashboard", studentDashboard);
router.get("/courses", studentCourses);
router.get("/courses/:courseId", getStudentCourse);
router.post("/courses/:courseId/enroll", enrollFreeCourse);
router.get("/lessons/:id", getStudentLesson);
router.post("/lessons/:id/complete", completeLesson);
router.get("/certificates", getCertificates);
router.get("/referral", getReferral);

export default router;
