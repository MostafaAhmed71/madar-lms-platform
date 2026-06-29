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
import { useAuthStore } from "@/lib/store/auth";

const schema = z.object({
  phone: z.string().regex(/^5\d{8}$/, "رقم الجوال غير صحيح (مثال: 5XXXXXXXX)"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await authApi.login(data);
      setAuth(res.user, res.accessToken);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.data?.requiresVerification) {
          router.push(`/verify-otp?phone=${data.phone}`);
          return;
        }
        setError(err.message);
      } else {
        setError("حدث خطأ، حاول مرة أخرى");
      }
    }
  };

  return (
    <AuthLayout title="تسجيل الدخول" subtitle="مرحباً بعودتك!">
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
          label="كلمة المرور"
          type="password"
          error={errors.password?.message}
          {...register("password")}
        />

        {error && (
          <p className="rounded-card bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "جاري الدخول..." : "دخول"}
        </Button>

        <div className="flex flex-col gap-2 text-center text-sm">
          <Link href="/forgot-password" className="text-orbit-purple hover:underline">
            نسيت كلمة المرور؟
          </Link>
          <p className="text-gray-500">
            ليس لديك حساب؟{" "}
            <Link href="/register" className="font-medium text-orbit-purple hover:underline">
              سجّل الآن
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
