import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import { getSettings } from "../lib/settings";
import {
  activateSubscription,
  enrollPaidCourse,
  sendTrialReminders,
} from "../utils/billing";

export async function adminDashboard(_req: AuthRequest, res: Response) {
  const [users, courses, subscriptions, requests, earnings] = await Promise.all([
    prisma.user.count(),
    prisma.course.count({ where: { isApproved: true } }),
    prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gt: new Date() } } }),
    prisma.subscriptionRequest.count({ where: { status: "PENDING" } }),
    prisma.teacherEarning.aggregate({ _sum: { amount: true }, where: { status: "PENDING" } }),
  ]);

  res.json({
    stats: {
      users,
      courses,
      activeSubscriptions: subscriptions,
      pendingSubscriptionRequests: requests,
      pendingEarnings: earnings._sum.amount || 0,
    },
  });
}

export async function listUsers(_req: AuthRequest, res: Response) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      role: true,
      isVerified: true,
      isTrial: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ users });
}

export async function updateUserRole(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const { role } = req.body as { role: string };
  if (!["STUDENT", "TEACHER", "ADMIN"].includes(role)) {
    res.status(400).json({ error: "دور غير صحيح" });
    return;
  }
  const user = await prisma.user.update({ where: { id }, data: { role: role as "STUDENT" | "TEACHER" | "ADMIN" } });
  res.json({ user: { id: user.id, role: user.role } });
}

export async function updateUserStatus(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const { isVerified } = req.body as { isVerified: boolean };
  await prisma.user.update({ where: { id }, data: { isVerified } });
  res.json({ message: "تم التحديث" });
}

export async function adminSubscribeUser(req: AuthRequest, res: Response) {
  const userId = req.params.id as string;
  const { planId } = req.body as { planId: string };
  try {
    const result = await activateSubscription(userId, planId);
    res.json({ message: "تم تفعيل الاشتراك", ...result });
  } catch {
    res.status(400).json({ error: "فشل تفعيل الاشتراك" });
  }
}

export async function adminEnrollUser(req: AuthRequest, res: Response) {
  const userId = req.params.id as string;
  const { courseId } = req.body as { courseId: string };
  try {
    await enrollPaidCourse(userId, courseId);
    res.json({ message: "تم تسجيل الطالب في الكورس" });
  } catch {
    res.status(400).json({ error: "فشل التسجيل" });
  }
}

export async function listAdminCourses(_req: AuthRequest, res: Response) {
  const courses = await prisma.course.findMany({
    include: {
      teacher: { select: { name: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ courses });
}

export async function approveCourse(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  await prisma.course.update({ where: { id }, data: { isApproved: true, isPublished: true } });
  res.json({ message: "تم اعتماد الكورس" });
}

export async function rejectCourse(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  await prisma.course.update({ where: { id }, data: { isApproved: false, isPublished: false } });
  res.json({ message: "تم رفض الكورس" });
}

const planSchema = z.object({
  nameAr: z.string().min(2),
  price: z.number().min(0),
  duration: z.number().int().min(1),
  courseLimit: z.number().int().min(1),
  isActive: z.boolean().optional(),
});

export async function listPlans(_req: AuthRequest, res: Response) {
  const plans = await prisma.plan.findMany({ orderBy: { price: "asc" } });
  res.json({ plans });
}

export async function createPlan(req: AuthRequest, res: Response) {
  const parsed = planSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }
  const plan = await prisma.plan.create({ data: parsed.data });
  res.status(201).json({ plan });
}

export async function updatePlan(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const parsed = planSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }
  const plan = await prisma.plan.update({ where: { id }, data: parsed.data });
  res.json({ plan });
}

export async function listPayments(_req: AuthRequest, res: Response) {
  const [subscriptions, enrollments, subRequests] = await Promise.all([
    prisma.subscription.findMany({
      include: {
        user: { select: { name: true, phone: true } },
        plan: { select: { nameAr: true, price: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.enrollment.findMany({
      where: { course: { isPaid: true, price: { gt: 0 } } },
      include: {
        user: { select: { name: true } },
        course: { select: { titleAr: true, price: true } },
      },
      orderBy: { enrolledAt: "desc" },
      take: 50,
    }),
    prisma.subscriptionRequest.findMany({
      where: { status: "PENDING" },
      include: {
        user: { select: { name: true, phone: true } },
        plan: { select: { nameAr: true, price: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  res.json({ subscriptions, enrollments, subscriptionRequests: subRequests });
}

export async function approveSubscriptionRequest(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const request = await prisma.subscriptionRequest.findUnique({ where: { id } });
  if (!request || request.status !== "PENDING") {
    res.status(404).json({ error: "الطلب غير موجود" });
    return;
  }

  try {
    await activateSubscription(request.userId, request.planId);
    await prisma.subscriptionRequest.update({ where: { id }, data: { status: "APPROVED" } });
    res.json({ message: "تمت الموافقة وتفعيل الاشتراك" });
  } catch {
    res.status(400).json({ error: "فشل تفعيل الاشتراك" });
  }
}

export async function rejectSubscriptionRequest(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  await prisma.subscriptionRequest.update({
    where: { id },
    data: { status: "REJECTED" },
  });
  res.json({ message: "تم رفض الطلب" });
}

export async function listTeachers(_req: AuthRequest, res: Response) {
  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER" },
    select: {
      id: true,
      name: true,
      phone: true,
      _count: { select: { courses: true } },
    },
  });
  res.json({ teachers });
}

export async function markEarningPaid(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  await prisma.teacherEarning.update({ where: { id }, data: { status: "PAID" } });
  res.json({ message: "تم تحديد الدفع" });
}

export async function listAdminPlatforms(_req: AuthRequest, res: Response) {
  const platforms = await prisma.platform.findMany({ orderBy: { order: "asc" } });
  res.json({ platforms });
}

const platformSchema = z.object({
  titleAr: z.string().min(3),
  description: z.string().min(10),
  features: z.array(z.string()),
  images: z.array(z.string()).optional(),
  videoUrl: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function createPlatform(req: AuthRequest, res: Response) {
  const parsed = platformSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }
  const platform = await prisma.platform.create({
    data: {
      ...parsed.data,
      features: parsed.data.features,
      images: parsed.data.images || [],
    },
  });
  res.status(201).json({ platform });
}

export async function updatePlatform(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const parsed = platformSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message });
    return;
  }
  const data = parsed.data.features
    ? { ...parsed.data, features: parsed.data.features, images: parsed.data.images || [] }
    : parsed.data;
  const platform = await prisma.platform.update({ where: { id }, data });
  res.json({ platform });
}

export async function listPlatformRequests(_req: AuthRequest, res: Response) {
  const requests = await prisma.platformRequest.findMany({
    include: {
      platform: { select: { titleAr: true } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ requests });
}

export async function updatePlatformRequestStatus(req: AuthRequest, res: Response) {
  const id = req.params.id as string;
  const { status } = req.body as { status: string };
  if (!["NEW", "CONTACTED", "CLOSED"].includes(status)) {
    res.status(400).json({ error: "حالة غير صحيحة" });
    return;
  }
  await prisma.platformRequest.update({
    where: { id },
    data: { status: status as "NEW" | "CONTACTED" | "CLOSED" },
  });
  res.json({ message: "تم التحديث" });
}

export async function getAdminSettings(_req: AuthRequest, res: Response) {
  const settings = await getSettings();
  res.json({ settings });
}

export async function updateAdminSettings(req: AuthRequest, res: Response) {
  const body = req.body as Record<string, string>;
  for (const [key, value] of Object.entries(body)) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: String(value) },
      update: { value: String(value) },
    });
  }
  res.json({ message: "تم حفظ الإعدادات" });
}

export async function adminReports(_req: AuthRequest, res: Response) {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  const [newUsers, newEnrollments, examAttempts, topCourses] = await Promise.all([
    prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.enrollment.count({ where: { enrolledAt: { gte: thirtyDaysAgo } } }),
    prisma.examAttempt.count({ where: { startedAt: { gte: thirtyDaysAgo } } }),
    prisma.course.findMany({
      where: { isApproved: true },
      select: {
        titleAr: true,
        _count: { select: { enrollments: true } },
      },
      orderBy: { enrollments: { _count: "desc" } },
      take: 5,
    }),
  ]);

  res.json({
    period: "30 days",
    newUsers,
    newEnrollments,
    examAttempts,
    topCourses,
  });
}

export async function runTrialReminders(_req: AuthRequest, res: Response) {
  const sent = await sendTrialReminders();
  res.json({ message: `تم إرسال ${sent} تذكير`, sent });
}

export async function listReferrals(_req: AuthRequest, res: Response) {
  const referrals = await prisma.referral.findMany({
    include: {
      referrer: { select: { name: true, referralCode: true } },
      referred: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json({ referrals });
}
