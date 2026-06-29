import { Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";

const requestSchema = z.object({ planId: z.string(), notes: z.string().optional() });

export async function requestSubscription(req: AuthRequest, res: Response) {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات غير صحيحة" });
    return;
  }

  const { planId, notes } = parsed.data;
  const plan = await prisma.plan.findUnique({ where: { id: planId, isActive: true } });
  if (!plan) {
    res.status(404).json({ error: "الخطة غير موجودة" });
    return;
  }

  const existing = await prisma.subscriptionRequest.findFirst({
    where: { userId: req.user!.id, planId, status: "PENDING" },
  });
  if (existing) {
    res.status(409).json({ error: "لديك طلب اشتراك قيد المراجعة" });
    return;
  }

  const request = await prisma.subscriptionRequest.create({
    data: { userId: req.user!.id, planId, notes },
    include: { plan: { select: { nameAr: true, price: true } } },
  });

  res.status(201).json({
    message: "تم إرسال طلب الاشتراك — سيتواصل معك الفريق قريباً",
    request,
  });
}

export async function mySubscription(req: AuthRequest, res: Response) {
  const userId = req.user!.id;

  const [active, pending, user] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, status: "ACTIVE", endDate: { gt: new Date() } },
      include: { plan: true },
      orderBy: { endDate: "desc" },
    }),
    prisma.subscriptionRequest.findFirst({
      where: { userId, status: "PENDING" },
      include: { plan: { select: { nameAr: true, price: true } } },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { isTrial: true, trialEndsAt: true },
    }),
  ]);

  res.json({ subscription: active, pendingRequest: pending, trial: user });
}

export async function requestCoursePurchase(req: AuthRequest, res: Response) {
  const courseId = req.params.courseId as string;
  const course = await prisma.course.findFirst({
    where: { id: courseId, isPaid: true, isPublished: true },
  });

  if (!course) {
    res.status(404).json({ error: "الكورس غير متاح" });
    return;
  }

  const whatsapp = (await prisma.setting.findUnique({ where: { key: "whatsapp_sales" } }))?.value
    || process.env.WHATSAPP_SALES_NUMBER
    || "966500000000";

  res.json({
    message: "تواصل معنا لتفعيل الكورس",
    whatsapp,
    course: { id: course.id, titleAr: course.titleAr, price: course.price },
  });
}
