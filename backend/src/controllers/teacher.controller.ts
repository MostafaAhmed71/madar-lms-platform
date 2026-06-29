import { Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import {
  assertTeacherOwnsCourse,
  assertTeacherOwnsExam,
  assertTeacherOwnsLesson,
  assertTeacherOwnsQuestion,
} from "../utils/teacher-guard";

const courseSchema = z.object({
  titleAr: z.string().min(3),
  description: z.string().min(10),
  price: z.number().min(0).default(0),
  isFree: z.boolean().default(false),
  isPaid: z.boolean().default(false),
  category: z.enum(["QUDURAT", "TAHSILI"]),
  thumbnail: z.string().optional(),
});

const lessonSchema = z.object({
  titleAr: z.string().min(2),
  type: z.enum(["VIDEO", "PDF", "BOTH"]),
  videoUrl: z.string().optional().nullable(),
  pdfUrl: z.string().optional().nullable(),
  duration: z.number().optional().nullable(),
  order: z.number().int().min(1),
});

const questionSchema = z.object({
  text: z.string().min(5),
  type: z.enum(["MCQ", "TRUE_FALSE"]),
  optionA: z.string().optional().nullable(),
  optionB: z.string().optional().nullable(),
  optionC: z.string().optional().nullable(),
  optionD: z.string().optional().nullable(),
  correctAnswer: z.string(),
  explanation: z.string().optional().nullable(),
});

const examSchema = z.object({
  titleAr: z.string().min(3),
  duration: z.number().int().min(1),
  passScore: z.number().int().min(1).max(100).default(85),
  order: z.number().int().min(1),
  questionIds: z.array(z.string()).min(1),
});

export async function teacherDashboard(req: AuthRequest, res: Response) {
  const teacherId = req.user!.id;
  const [courses, earnings, studentCount] = await Promise.all([
    prisma.course.count({ where: { teacherId } }),
    prisma.teacherEarning.aggregate({
      where: { teacherId },
      _sum: { amount: true },
    }),
    prisma.enrollment.count({
      where: { course: { teacherId } },
    }),
  ]);

  res.json({
    stats: {
      courses,
      totalEarnings: earnings._sum.amount || 0,
      students: studentCount,
    },
  });
}

export async function listTeacherCourses(req: AuthRequest, res: Response) {
  const courses = await prisma.course.findMany({
    where: { teacherId: req.user!.id },
    include: {
      _count: { select: { lessons: true, questions: true, exams: true, enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ courses });
}

export async function createCourse(req: AuthRequest, res: Response) {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const course = await prisma.course.create({
    data: { ...parsed.data, teacherId: req.user!.id },
  });
  res.status(201).json({ course });
}

export async function updateCourse(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const course = await assertTeacherOwnsCourse(req, res, id);
  if (!course) return;

  const parsed = courseSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const updated = await prisma.course.update({ where: { id }, data: parsed.data });
  res.json({ course: updated });
}

export async function deleteCourse(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const course = await assertTeacherOwnsCourse(req, res, id);
  if (!course) return;

  await prisma.course.delete({ where: { id } });
  res.json({ message: "تم حذف الكورس" });
}

export async function getTeacherCourse(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const course = await prisma.course.findFirst({
    where: { id, teacherId: req.user!.id },
    include: {
      lessons: { orderBy: { order: "asc" } },
      questions: { orderBy: { createdAt: "desc" } },
      exams: { orderBy: { order: "asc" } },
    },
  });
  if (!course) {
    res.status(404).json({ error: "الكورس غير موجود" });
    return;
  }
  res.json({ course });
}

export async function createLesson(req: AuthRequest, res: Response) {
  const courseId = req.params.id as string;
  const course = await assertTeacherOwnsCourse(req, res, courseId);
  if (!course) return;

  const parsed = lessonSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const lesson = await prisma.lesson.create({
    data: { ...parsed.data, courseId },
  });
  res.status(201).json({ lesson });
}

export async function updateLesson(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const lesson = await assertTeacherOwnsLesson(req, res, id);
  if (!lesson) return;

  const parsed = lessonSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const updated = await prisma.lesson.update({ where: { id }, data: parsed.data });
  res.json({ lesson: updated });
}

export async function deleteLesson(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const lesson = await assertTeacherOwnsLesson(req, res, id);
  if (!lesson) return;

  await prisma.lesson.delete({ where: { id } });
  res.json({ message: "تم حذف الدرس" });
}

export async function createQuestion(req: AuthRequest, res: Response) {
  const courseId = req.params.id as string;
  const course = await assertTeacherOwnsCourse(req, res, courseId);
  if (!course) return;

  const parsed = questionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const question = await prisma.question.create({
    data: { ...parsed.data, courseId },
  });
  res.status(201).json({ question });
}

export async function updateQuestion(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const question = await assertTeacherOwnsQuestion(req, res, id);
  if (!question) return;

  const parsed = questionSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const updated = await prisma.question.update({ where: { id }, data: parsed.data });
  res.json({ question: updated });
}

export async function deleteQuestion(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const question = await assertTeacherOwnsQuestion(req, res, id);
  if (!question) return;

  await prisma.question.delete({ where: { id } });
  res.json({ message: "تم حذف السؤال" });
}

export async function createExam(req: AuthRequest, res: Response) {
  const courseId = req.params.id as string;
  const course = await assertTeacherOwnsCourse(req, res, courseId);
  if (!course) return;

  const parsed = examSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const exam = await prisma.exam.create({
    data: {
      ...parsed.data,
      courseId,
      questionIds: parsed.data.questionIds,
    },
  });
  res.status(201).json({ exam });
}

export async function updateExam(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const exam = await assertTeacherOwnsExam(req, res, id);
  if (!exam) return;

  const parsed = examSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }

  const data = parsed.data.questionIds
    ? { ...parsed.data, questionIds: parsed.data.questionIds }
    : parsed.data;

  const updated = await prisma.exam.update({ where: { id }, data });
  res.json({ exam: updated });
}

export async function getTeacherEarnings(req: AuthRequest, res: Response) {
  const earnings = await prisma.teacherEarning.findMany({
    where: { teacherId: req.user!.id },
    include: { course: { select: { titleAr: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ earnings });
}

export async function getTeacherStudents(req: AuthRequest, res: Response) {
  const enrollments = await prisma.enrollment.findMany({
    where: { course: { teacherId: req.user!.id } },
    include: {
      user: { select: { id: true, name: true, phone: true } },
      course: { select: { titleAr: true } },
    },
    orderBy: { enrolledAt: "desc" },
  });
  res.json({ students: enrollments });
}
