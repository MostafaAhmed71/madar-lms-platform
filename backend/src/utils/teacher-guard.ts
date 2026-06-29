import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

export async function assertTeacherOwnsCourse(
  req: AuthRequest,
  res: Response,
  courseId: string
) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId: req.user!.id },
  });
  if (!course) {
    res.status(404).json({ error: "الكورس غير موجود" });
    return null;
  }
  return course;
}

export async function assertTeacherOwnsLesson(
  req: AuthRequest,
  res: Response,
  lessonId: string
) {
  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, course: { teacherId: req.user!.id } },
    include: { course: true },
  });
  if (!lesson) {
    res.status(404).json({ error: "الدرس غير موجود" });
    return null;
  }
  return lesson;
}

export async function assertTeacherOwnsQuestion(
  req: AuthRequest,
  res: Response,
  questionId: string
) {
  const question = await prisma.question.findFirst({
    where: { id: questionId, course: { teacherId: req.user!.id } },
  });
  if (!question) {
    res.status(404).json({ error: "السؤال غير موجود" });
    return null;
  }
  return question;
}

export async function assertTeacherOwnsExam(
  req: AuthRequest,
  res: Response,
  examId: string
) {
  const exam = await prisma.exam.findFirst({
    where: { id: examId, course: { teacherId: req.user!.id } },
  });
  if (!exam) {
    res.status(404).json({ error: "الاختبار غير موجود" });
    return null;
  }
  return exam;
}
