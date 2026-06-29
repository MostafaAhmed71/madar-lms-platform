import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import {
  checkAccess,
  loadUserForAccess,
  accessReasonMessages,
} from "../utils/access";
import { updateCourseProgress } from "../utils/certificate";
import { getPublicUrl } from "../lib/storage";

export async function studentDashboard(req: AuthRequest, res: Response) {
  const userId = req.user!.id;

  const [enrollments, certificates, activeSub] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: { id: true, titleAr: true, thumbnail: true, category: true },
        },
      },
      orderBy: { enrolledAt: "desc" },
      take: 5,
    }),
    prisma.certificate.count({ where: { userId } }),
    prisma.subscription.findFirst({
      where: { userId, status: "ACTIVE", endDate: { gt: new Date() } },
    }),
  ]);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isTrial: true, trialEndsAt: true, referralCode: true },
  });

  res.json({
    enrollments,
    certificateCount: certificates,
    hasSubscription: !!activeSub,
    isTrial: user?.isTrial,
    trialEndsAt: user?.trialEndsAt,
    referralCode: user?.referralCode,
  });
}

export async function studentCourses(req: AuthRequest, res: Response) {
  const userId = req.user!.id;

  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        include: {
          _count: { select: { lessons: true, exams: true } },
          teacher: { select: { name: true } },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  const completions = await prisma.lessonCompletion.findMany({
    where: { userId },
    select: { lessonId: true },
  });
  const completedSet = new Set(completions.map((c) => c.lessonId));

  const courses = enrollments.map((e) => ({
    ...e.course,
    progress: e.progress,
    isCompleted: e.isCompleted,
    enrolledAt: e.enrolledAt,
  }));

  res.json({ courses, completedLessonIds: [...completedSet] });
}

export async function getStudentCourse(req: AuthRequest, res: Response) {
  const userId = req.user!.id;
  const courseId = req.params.courseId as string;

  const course = await prisma.course.findFirst({
    where: { id: courseId, isPublished: true, isApproved: true },
    include: {
      lessons: { orderBy: { order: "asc" } },
      exams: { orderBy: { order: "asc" }, select: { id: true, titleAr: true, order: true, duration: true } },
      teacher: { select: { name: true } },
    },
  });

  if (!course) {
    res.status(404).json({ error: "الكورس غير موجود" });
    return;
  }

  const user = await loadUserForAccess(userId);
  if (!user) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }

  const completions = await prisma.lessonCompletion.findMany({
    where: { userId, lesson: { courseId } },
    select: { lessonId: true },
  });
  const completedIds = completions.map((c) => c.lessonId);

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  const lessonsWithAccess = course.lessons.map((lesson) => {
    const access = checkAccess(user, { ...lesson, course: { isPaid: course.isPaid } });
    return {
      id: lesson.id,
      titleAr: lesson.titleAr,
      type: lesson.type,
      duration: lesson.duration,
      order: lesson.order,
      completed: completedIds.includes(lesson.id),
      hasAccess: access.access,
      accessReason: access.access ? null : accessReasonMessages[access.reason] || access.reason,
    };
  });

  res.json({
    course: {
      id: course.id,
      titleAr: course.titleAr,
      description: course.description,
      category: course.category,
      teacher: course.teacher,
      exams: course.exams,
    },
    lessons: lessonsWithAccess,
    progress: enrollment?.progress || 0,
    isCompleted: enrollment?.isCompleted || false,
  });
}

export async function getStudentLesson(req: AuthRequest, res: Response) {
  const userId = req.user!.id;
  const lessonId = req.params.id as string;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true },
  });

  if (!lesson) {
    res.status(404).json({ error: "الدرس غير موجود" });
    return;
  }

  const user = await loadUserForAccess(userId);
  if (!user) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }

  const access = checkAccess(user, {
    order: lesson.order,
    courseId: lesson.courseId,
    course: { isPaid: lesson.course.isPaid },
  });

  if (!access.access) {
    res.status(403).json({
      error: accessReasonMessages[access.reason] || access.reason,
      reason: access.reason,
    });
    return;
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId, courseId: lesson.courseId } },
    create: { userId, courseId: lesson.courseId },
    update: {},
  });

  const completed = await prisma.lessonCompletion.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });

  const allLessons = await prisma.lesson.findMany({
    where: { courseId: lesson.courseId },
    orderBy: { order: "asc" },
    select: { id: true, titleAr: true, order: true },
  });

  res.json({
    lesson: {
      id: lesson.id,
      titleAr: lesson.titleAr,
      type: lesson.type,
      videoUrl: lesson.videoUrl ? getPublicUrl(lesson.videoUrl) : null,
      pdfUrl: lesson.pdfUrl ? getPublicUrl(lesson.pdfUrl) : null,
      duration: lesson.duration,
      order: lesson.order,
      courseId: lesson.courseId,
      courseTitle: lesson.course.titleAr,
      completed: !!completed,
    },
    navigation: allLessons,
  });
}

export async function completeLesson(req: AuthRequest, res: Response) {
  const userId = req.user!.id;
  const lessonId = req.params.id as string;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: true },
  });

  if (!lesson) {
    res.status(404).json({ error: "الدرس غير موجود" });
    return;
  }

  const user = await loadUserForAccess(userId);
  if (!user) {
    res.status(401).json({ error: "غير مصرح" });
    return;
  }

  const access = checkAccess(user, {
    order: lesson.order,
    courseId: lesson.courseId,
    course: { isPaid: lesson.course.isPaid },
  });

  if (!access.access) {
    res.status(403).json({ error: accessReasonMessages[access.reason] });
    return;
  }

  await prisma.lessonCompletion.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId },
    update: {},
  });

  await updateCourseProgress(userId, lesson.courseId);

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.courseId } },
  });

  res.json({
    message: "تم إتمام الدرس",
    progress: enrollment?.progress || 0,
    isCompleted: enrollment?.isCompleted || false,
  });
}

export async function getCertificates(req: AuthRequest, res: Response) {
  const certificates = await prisma.certificate.findMany({
    where: { userId: req.user!.id },
    include: {
      course: { select: { titleAr: true, category: true } },
    },
    orderBy: { issuedAt: "desc" },
  });
  res.json({ certificates });
}

export async function getReferral(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { referralCode: true },
  });

  const referrals = await prisma.referral.findMany({
    where: { referrerId: req.user!.id },
    include: { referred: { select: { name: true, createdAt: true } } },
    orderBy: { createdAt: "desc" },
  });

  res.json({ referralCode: user?.referralCode, referrals });
}

export async function enrollFreeCourse(req: AuthRequest, res: Response) {
  const courseId = req.params.courseId as string;
  const course = await prisma.course.findFirst({
    where: { id: courseId, isFree: true, isPublished: true, isApproved: true },
  });

  if (!course) {
    res.status(404).json({ error: "الكورس غير متاح للتسجيل" });
    return;
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: req.user!.id, courseId } },
    create: { userId: req.user!.id, courseId },
    update: {},
  });

  res.json({ message: "تم التسجيل في الكورس" });
}
