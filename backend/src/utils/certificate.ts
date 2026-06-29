import { prisma } from "../lib/prisma";

export async function checkAndIssueCertificate(userId: string, courseId: string): Promise<boolean> {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { lessons: true, exams: true },
  });
  if (!course) return false;

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment?.isCompleted) return false;

  for (const exam of course.exams) {
    const passed = await prisma.examAttempt.findFirst({
      where: { userId, examId: exam.id, passed: true },
    });
    if (!passed) return false;
  }

  await prisma.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {},
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user?.email) {
    const { sendCertificateEmail } = await import("../lib/email");
    await sendCertificateEmail(user.name, user.email, course.titleAr);
  }

  return true;
}

export async function updateCourseProgress(userId: string, courseId: string): Promise<void> {
  const [totalLessons, completedLessons] = await Promise.all([
    prisma.lesson.count({ where: { courseId } }),
    prisma.lessonCompletion.count({
      where: { userId, lesson: { courseId } },
    }),
  ]);

  const progress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const isCompleted = totalLessons > 0 && completedLessons >= totalLessons;

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId, progress, isCompleted },
    update: { progress, isCompleted },
  });

  if (isCompleted) {
    await checkAndIssueCertificate(userId, courseId);
  }
}
