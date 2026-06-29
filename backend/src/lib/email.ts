import { Resend } from "resend";

const FROM = "مدار <noreply@madar.edu.sa>";
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

async function send(to: string, subject: string, html: string) {
  if (!resend) {
    console.log(`[DEV EMAIL] To: ${to} | ${subject}`);
    return;
  }
  try {
    await resend.emails.send({ from: FROM, to, subject, html });
  } catch (err) {
    console.error("[Email failed]", err);
  }
}

export const sendWelcomeEmail = (name: string, email: string) =>
  send(
    email,
    "مرحباً بك في مدار التعليمية 🎓",
    `<div dir="rtl"><h2>أهلاً ${name}!</h2><p>مدارك تبدأ هنا</p></div>`
  );

export const sendSubscriptionEmail = (name: string, email: string, planName: string) =>
  send(
    email,
    "تم تفعيل اشتراكك ✅",
    `<div dir="rtl"><h2>تم تفعيل اشتراك ${planName}</h2><p>يمكنك الآن الوصول لكل الكورسات</p></div>`
  );

export const sendCourseConfirmationEmail = (name: string, email: string, courseName: string) =>
  send(
    email,
    `تم تفعيل "${courseName}" بنجاح ✅`,
    `<div dir="rtl"><h2>تم التفعيل بنجاح!</h2><p>يمكنك الآن الوصول لكورس ${courseName}</p></div>`
  );

export const sendCertificateEmail = (name: string, email: string, courseName: string) =>
  send(
    email,
    `مبروك! أتممت "${courseName}" 🏆`,
    `<div dir="rtl"><h2>مبروك ${name}!</h2><p>حصلت على شهادة إتمام ${courseName}</p></div>`
  );

export const sendTrialReminderEmail = (name: string, email: string, daysLeft: number) =>
  send(
    email,
    `تبقى ${daysLeft} أيام على انتهاء تجربتك المجانية ⏰`,
    `<div dir="rtl"><h2>تذكير مهم!</h2><p>تجربتك المجانية تنتهي خلال ${daysLeft} أيام</p><p><a href="${process.env.FRONTEND_URL}/pricing">ترقية اشتراكك</a></p></div>`
  );

export async function sendCertificateEmailByUserId(userId: string, courseId: string) {
  const { prisma } = await import("./prisma");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (user?.email && course) {
    await sendCertificateEmail(user.name, user.email, course.titleAr);
  }
}
