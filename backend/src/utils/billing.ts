import { prisma } from "../lib/prisma";
import { getSetting } from "../lib/settings";

export async function getDiscount(userId: string, planPrice: number): Promise<number> {
  const referral = await prisma.referral.findFirst({
    where: { referredId: userId, isUsed: false },
  });
  if (!referral) return 0;

  await prisma.referral.update({
    where: { id: referral.id },
    data: { isUsed: true },
  });

  return planPrice * (referral.discountValue / 100);
}

export async function calculateTeacherEarning(courseId: string, saleAmount: number): Promise<void> {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return;

  const rate = parseFloat(await getSetting("commission_rate"));
  const earning = saleAmount * (rate / 100);

  await prisma.teacherEarning.create({
    data: {
      teacherId: course.teacherId,
      courseId,
      amount: earning,
      commissionRate: rate,
      status: "PENDING",
    },
  });
}

export async function activateSubscription(userId: string, planId: string) {
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) throw new Error("Plan not found");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");

  let price = plan.price;
  const discount = await getDiscount(userId, price);
  price = price - discount;

  await prisma.subscription.create({
    data: {
      userId,
      planId,
      endDate: new Date(Date.now() + plan.duration * 86400000),
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { isTrial: false },
  });

  if (user.email) {
    const { sendSubscriptionEmail } = await import("../lib/email");
    await sendSubscriptionEmail(user.name, user.email, plan.nameAr);
  }

  return { price, discount, plan };
}

export async function enrollPaidCourse(userId: string, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new Error("Course not found");

  const user = await prisma.user.findUnique({ where: { id: userId } });

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {},
  });

  if (course.price > 0) {
    await calculateTeacherEarning(courseId, course.price);
  }

  if (user?.email) {
    const { sendCourseConfirmationEmail } = await import("../lib/email");
    await sendCourseConfirmationEmail(user.name, user.email, course.titleAr);
  }
}

export async function sendTrialReminders(): Promise<number> {
  const trialDays = parseInt(await getSetting("trial_duration_days"), 10);
  const users = await prisma.user.findMany({
    where: { isTrial: true, trialEndsAt: { not: null } },
  });

  let sent = 0;
  for (const user of users) {
    if (!user.trialEndsAt || !user.email) continue;
    const daysLeft = Math.ceil((user.trialEndsAt.getTime() - Date.now()) / 86400000);
    if (daysLeft === 3 || daysLeft === 7) {
      const { sendTrialReminderEmail } = await import("../lib/email");
      await sendTrialReminderEmail(user.name, user.email, daysLeft);
      sent++;
    }
  }
  return sent;
}
