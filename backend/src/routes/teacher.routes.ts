import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import {
  teacherDashboard,
  listTeacherCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeacherCourse,
  createLesson,
  updateLesson,
  deleteLesson,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  createExam,
  updateExam,
  getTeacherEarnings,
  getTeacherStudents,
} from "../controllers/teacher.controller";

const router = Router();

router.use(authMiddleware, requireRole("TEACHER", "ADMIN"));

router.get("/dashboard", teacherDashboard);
router.get("/courses", listTeacherCourses);
router.post("/courses", createCourse);
router.get("/courses/:id", getTeacherCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

router.post("/courses/:id/lessons", createLesson);
router.put("/lessons/:id", updateLesson);
router.delete("/lessons/:id", deleteLesson);

router.post("/courses/:id/questions", createQuestion);
router.put("/questions/:id", updateQuestion);
router.delete("/questions/:id", deleteQuestion);

router.post("/courses/:id/exams", createExam);
router.put("/exams/:id", updateExam);

router.get("/earnings", getTeacherEarnings);
router.get("/students", getTeacherStudents);

export default router;
