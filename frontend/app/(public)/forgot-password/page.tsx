"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

const schema = z.object({
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح"),
  otp: z.string().length(6, "رمز التحقق 6 أرقام"),
  newPassword: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [step, setStep] = useState<"phone" | "reset">("phone");
  const [phone, setPhone] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const sendOtp = async (phoneNum: string) => {
    setError("");
    try {
      await authApi.sendOtp(phoneNum);
      setPhone(phoneNum);
      setValue("phone", phoneNum);
      setStep("reset");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ");
    }
  };

  const onSubmitPhone = async (data: Pick<FormData, "phone">) => {
    await sendOtp(data.phone);
  };

  const onSubmitReset = async (data: FormData) => {
    setError("");
    try {
      await authApi.forgotPassword(data);
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ");
    }
  };

  return (
    <AuthLayout
      title="استعادة كلمة المرور"
      subtitle={step === "phone" ? "أدخل رقم جوالك لإرسال رمز التحقق" : "أدخل الرمز وكلمة المرور الجديدة"}
    >
      {step === "phone" ? (
        <form
          onSubmit={handleSubmit(onSubmitPhone)}
          className="space-y-4"
        >
          <Input
            label="رقم الجوال"
            placeholder="5XXXXXXXX"
            type="tel"
            dir="ltr"
            error={errors.phone?.message}
            {...register("phone")}
          />
          {error && (
            <p className="rounded-card bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "جاري الإرسال..." : "إرسال رمز التحقق"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleSubmit(onSubmitReset)} className="space-y-4">
          <input type="hidden" {...register("phone")} value={phone} />
          <Input
            label="رمز التحقق"
            placeholder="123456"
            type="text"
            inputMode="numeric"
            maxLength={6}
            dir="ltr"
            error={errors.otp?.message}
            {...register("otp")}
          />
          <Input
            label="كلمة المرور الجديدة"
            type="password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          {error && (
            <p className="rounded-card bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "جاري التغيير..." : "تغيير كلمة المرور"}
          </Button>
        </form>
      )}

      <p className="mt-4 text-center text-sm">
        <Link href="/login" className="text-orbit-purple hover:underline">
          العودة لتسجيل الدخول
        </Link>
      </p>
    </AuthLayout>
  );
}
