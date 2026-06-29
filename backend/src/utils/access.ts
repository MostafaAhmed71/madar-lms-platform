import { prisma } from "../lib/prisma";

type AccessResult =
  | { access: true }
  | { access: false; reason: string };

interface AccessUser {
  id: string;
  isTrial: boolean;
  trialEndsAt: Date | null;
  subscriptions: { endDate: Date; status: string }[];
  enrollments: { courseId: string }[];
}

interface AccessLesson {
  order: number;
  courseId: string;
  course: { isPaid: boolean };
}

export async function loadUserForAccess(userId: string): Promise<AccessUser | null> {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscriptions: {
        where: { status: "ACTIVE", endDate: { gt: new Date() } },
        take: 1,
      },
      enrollments: { select: { courseId: true } },
    },
  });
}

export function checkAccess(user: AccessUser, lesson: AccessLesson): AccessResult {
  if (user.isTrial) {
    const valid = user.trialEndsAt && new Date() < new Date(user.trialEndsAt);
    if (!valid) return { access: false, reason: "trial_expired" };
    if (lesson.order > 1) return { access: false, reason: "trial_limited" };
    return { access: true };
  }

  const sub = user.subscriptions[0];
  if (!sub || new Date() > new Date(sub.endDate)) {
    return { access: false, reason: "no_subscription" };
  }

  if (lesson.course.isPaid) {
    const enrolled = user.enrollments.some((e) => e.courseId === lesson.courseId);
    if (!enrolled) return { access: false, reason: "not_purchased" };
  }

  return { access: true };
}

export async function canAccessExam(userId: string, examId: string): Promise<boolean> {
  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) return false;
  if (exam.order === 1) return true;

  const prevExam = await prisma.exam.findFirst({
    where: { courseId: exam.courseId, order: exam.order - 1 },
  });
  if (!prevExam) return true;

  const passed = await prisma.examAttempt.findFirst({
    where: { userId, examId: prevExam.id, passed: true },
  });

  return !!passed;
}

export const accessReasonMessages: Record<string, string> = {
  trial_expired: "انتهت تجربتك المجانية",
  trial_limited: "التجربة المجانية تشمل الدرس الأول فقط",
  no_subscription: "تحتاج اشتراكاً نشطاً",
  not_purchased: "يجب شراء هذا الكورس أولاً",
};
