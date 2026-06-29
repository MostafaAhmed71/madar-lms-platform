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
  name: z.string().min(2, "الاسم قصير جداً"),
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح (مثال: 5XXXXXXXX)"),
  password: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
  referralCode: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      await authApi.register(data);
      router.push(`/verify-otp?phone=${data.phone}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ، حاول مرة أخرى");
    }
  };

  return (
    <AuthLayout
      title="إنشاء حساب"
      subtitle="ابدأ تجربتك المجانية 21 يوماً"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="الاسم الكامل"
          placeholder="محمد أحمد"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="رقم الجوال"
          placeholder="5XXXXXXXX"
          type="tel"
          dir="ltr"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="كلمة المرور"
          type="password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="كود الدعوة (اختياري)"
          placeholder="ABC12345"
          dir="ltr"
          error={errors.referralCode?.message}
          {...register("referralCode")}
        />

        {error && (
          <p className="rounded-card bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}

        <Button type="submit" variant="cta" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "جاري التسجيل..." : "إنشاء حساب"}
        </Button>

        <p className="text-center text-sm text-gray-500">
          لديك حساب؟{" "}
          <Link href="/login" className="font-medium text-orbit-purple hover:underline">
            سجّل دخول
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
