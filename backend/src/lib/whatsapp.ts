import { prisma } from "./prisma";

export async function sendOTP(phone: string): Promise<void> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000;

  await prisma.setting.upsert({
    where: { key: `otp_${phone}` },
    create: { key: `otp_${phone}`, value: JSON.stringify({ otp, expiresAt }) },
    update: { value: JSON.stringify({ otp, expiresAt }) },
  });

  const openwaUrl = process.env.OPENWA_URL;

  if (!openwaUrl) {
    console.log(`[DEV OTP] phone: ${phone} → code: ${otp}`);
    return;
  }

  try {
    await fetch(`${openwaUrl}/api/sendText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: process.env.OPENWA_SESSION,
        to: `966${phone}@c.us`,
        content: `مرحباً بك في مدار التعليمية 🎓\n\nرمز التحقق: *${otp}*\n\nصالح لمدة 5 دقائق ⏱️\n\nمدارك تبدأ هنا`,
      }),
    });
  } catch (err) {
    console.error("[WhatsApp OTP failed]", err);
    console.log(`[FALLBACK OTP] phone: ${phone} → code: ${otp}`);
  }
}

export async function verifyOTP(phone: string, otp: string): Promise<boolean> {
  const stored = await prisma.setting.findUnique({ where: { key: `otp_${phone}` } });
  if (!stored) return false;

  const { otp: storedOTP, expiresAt } = JSON.parse(stored.value) as {
    otp: string;
    expiresAt: number;
  };

  if (Date.now() > expiresAt) return false;
  if (storedOTP !== otp) return false;

  await prisma.setting.delete({ where: { key: `otp_${phone}` } });
  return true;
}
