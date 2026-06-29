import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";
import { sendOTP, verifyOTP } from "../lib/whatsapp";
import { getSetting } from "../lib/settings";
import { applyReferral, generateReferralCode } from "../utils/referral";
import { AuthRequest } from "../middleware/auth";

const REFRESH_COOKIE = "madar_refresh";

const registerSchema = z.object({
  name: z.string().min(2, "الاسم قصير جداً"),
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح (مثال: 5XXXXXXXX)"),
  password: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
  referralCode: z.string().optional(),
});

const loginSchema = z.object({
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

const otpSchema = z.object({
  phone: z.string().regex(/^5\d{8}$/),
  otp: z.string().length(6, "رمز التحقق 6 أرقام"),
});

const sendOtpSchema = z.object({
  phone: z.string().regex(/^5\d{8}$/),
});

const forgotPasswordSchema = z.object({
  phone: z.string().regex(/^5\d{8}$/),
  otp: z.string().length(6),
  newPassword: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
});

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

function issueTokens(res: Response, user: { id: string; role: string }) {
  const payload = { userId: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

function sanitizeUser(user: {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: string;
  isVerified: boolean;
  isTrial: boolean;
  trialEndsAt: Date | null;
  referralCode: string;
  avatar: string | null;
}) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    isTrial: user.isTrial,
    trialEndsAt: user.trialEndsAt,
    referralCode: user.referralCode,
    avatar: user.avatar,
  };
}

async function createUniqueReferralCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = generateReferralCode();
    const exists = await prisma.user.findUnique({ where: { referralCode: code } });
    if (!exists) return code;
  }
  throw new Error("Failed to generate referral code");
}

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message || "بيانات غير صحيحة" });
    return;
  }

  const { name, phone, password, referralCode } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) {
    res.status(409).json({ error: "رقم الجوال مسجل مسبقاً" });
    return;
  }

  const trialDays = parseInt(await getSetting("trial_duration_days"), 10);
  const trialEndsAt = new Date(Date.now() + trialDays * 86400000);
  const hashedPassword = await bcrypt.hash(password, 12);
  const code = await createUniqueReferralCode();

  const user = await prisma.user.create({
    data: {
      name,
      phone,
      password: hashedPassword,
      referralCode: code,
      isTrial: true,
      trialEndsAt,
      isVerified: false,
    },
  });

  await applyReferral(user.id, referralCode);
  await sendOTP(phone);

  res.status(201).json({
    message: "تم إنشاء الحساب، أدخل رمز التحقق",
    phone,
    requiresVerification: true,
  });
}

export async function sendOtp(req: Request, res: Response) {
  const parsed = sendOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "رقم الجوال غير صحيح" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { phone: parsed.data.phone } });
  if (!user) {
    res.status(404).json({ error: "الحساب غير موجود" });
    return;
  }

  await sendOTP(parsed.data.phone);
  res.json({ message: "تم إرسال رمز التحقق" });
}

export async function verifyOtp(req: Request, res: Response) {
  const parsed = otpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message || "بيانات غير صحيحة" });
    return;
  }

  const { phone, otp } = parsed.data;
  const valid = await verifyOTP(phone, otp);
  if (!valid) {
    res.status(400).json({ error: "رمز التحقق غير صحيح أو منتهي" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    res.status(404).json({ error: "الحساب غير موجود" });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true },
  });

  const accessToken = issueTokens(res, updated);

  if (updated.email) {
    const { sendWelcomeEmail } = await import("../lib/email");
    await sendWelcomeEmail(updated.name, updated.email);
  }

  res.json({
    message: "تم التحقق بنجاح",
    accessToken,
    user: sanitizeUser(updated),
  });
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message || "بيانات غير صحيحة" });
    return;
  }

  const { phone, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    res.status(401).json({ error: "رقم الجوال أو كلمة المرور غير صحيحة" });
    return;
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    res.status(401).json({ error: "رقم الجوال أو كلمة المرور غير صحيحة" });
    return;
  }

  if (!user.isVerified) {
    await sendOTP(phone);
    res.status(403).json({
      error: "يجب التحقق من رقم الجوال أولاً",
      requiresVerification: true,
      phone,
    });
    return;
  }

  const accessToken = issueTokens(res, user);
  res.json({
    message: "تم تسجيل الدخول",
    accessToken,
    user: sanitizeUser(user),
  });
}

export async function refreshToken(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    res.status(401).json({ error: "لا توجد جلسة" });
    return;
  }

  try {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      res.status(401).json({ error: "المستخدم غير موجود" });
      return;
    }

    const accessToken = issueTokens(res, user);
    res.json({ accessToken, user: sanitizeUser(user) });
  } catch {
    res.status(401).json({ error: "انتهت صلاحية الجلسة" });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(REFRESH_COOKIE, { path: "/" });
  res.json({ message: "تم تسجيل الخروج" });
}

export async function forgotPassword(req: Request, res: Response) {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0]?.message || "بيانات غير صحيحة" });
    return;
  }

  const { phone, otp, newPassword } = parsed.data;
  const valid = await verifyOTP(phone, otp);
  if (!valid) {
    res.status(400).json({ error: "رمز التحقق غير صحيح أو منتهي" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    res.status(404).json({ error: "الحساب غير موجود" });
    return;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });

  res.json({ message: "تم تغيير كلمة المرور بنجاح" });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) {
    res.status(404).json({ error: "المستخدم غير موجود" });
    return;
  }
  res.json({ user: sanitizeUser(user) });
}
