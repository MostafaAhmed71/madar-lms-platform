"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuthStore } from "@/lib/store/auth";

const schema = z.object({
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح"),
  otp: z.string().length(6, "رمز التحقق 6 أرقام"),
});

type FormData = z.infer<typeof schema>;

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState("");
  const [resendMsg, setResendMsg] = useState("");

  const defaultPhone = searchParams.get("phone") || "";

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { phone: defaultPhone },
  });

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await authApi.verifyOtp(data);
      setAuth(res.user, res.accessToken);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ، حاول مرة أخرى");
    }
  };

  const handleResend = async () => {
    setResendMsg("");
    setError("");
    try {
      await authApi.sendOtp(getValues("phone"));
      setResendMsg("تم إرسال رمز جديد");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "فشل إرسال الرمز");
    }
  };

  return (
    <AuthLayout title="التحقق من الجوال" subtitle="أدخل رمز التحقق المرسل عبر واتساب">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="رقم الجوال"
          placeholder="5XXXXXXXX"
          type="tel"
          dir="ltr"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="رمز التحقق"
          placeholder="123456"
          type="text"
          inputMode="numeric"
          maxLength={6}
          dir="ltr"
          className="text-center text-2xl tracking-widest"
          error={errors.otp?.message}
          {...register("otp")}
        />

        {error && (
          <p className="rounded-card bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}
        {resendMsg && (
          <p className="rounded-card bg-green-50 px-4 py-2 text-sm text-growth-green">{resendMsg}</p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "جاري التحقق..." : "تحقق"}
        </Button>

        <div className="flex flex-col gap-2 text-center text-sm">
          <button
            type="button"
            onClick={handleResend}
            className="text-orbit-purple hover:underline"
          >
            إعادة إرسال الرمز
          </button>
          <Link href="/login" className="text-gray-500 hover:underline">
            العودة لتسجيل الدخول
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpForm />
    </Suspense>
  );
}
