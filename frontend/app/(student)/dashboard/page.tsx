"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth";

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!accessToken) {
      refreshSession().then((ok) => {
        if (!ok) router.replace("/login");
      });
    }
  }, [accessToken, refreshSession, router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">جاري التحميل...</p>
      </div>
    );
  }

  const trialDaysLeft = user.trialEndsAt
    ? Math.max(0, Math.ceil((new Date(user.trialEndsAt).getTime() - Date.now()) / 86400000))
    : 0;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">
          مرحباً، {user.name} 👋
        </h1>

        {user.isTrial && (
          <Card className="mt-6 border-solar-gold/30 bg-solar-gold/5">
            <p className="text-space-black">
              تجربتك المجانية: <strong>{trialDaysLeft} يوم</strong> متبقٍ
            </p>
            <Link href="/pricing" className="mt-3 inline-block">
              <Button variant="cta" size="sm">ترقية الاشتراك</Button>
            </Link>
          </Card>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/my-courses">
            <Card hover className="h-full">
              <h3 className="font-heading text-lg font-bold">كورساتي</h3>
              <p className="mt-1 text-sm text-gray-500">تابع تعلمك</p>
            </Card>
          </Link>
          <Link href="/certificates">
            <Card hover className="h-full">
              <h3 className="font-heading text-lg font-bold">شهاداتي</h3>
              <p className="mt-1 text-sm text-gray-500">شهادات الإتمام</p>
            </Card>
          </Link>
          <Link href="/courses">
            <Card hover className="h-full">
              <h3 className="font-heading text-lg font-bold">استكشف الكورسات</h3>
              <p className="mt-1 text-sm text-gray-500">كورسات القدرات والتحصيلي</p>
            </Card>
          </Link>
          <Link href="/referral">
            <Card hover className="h-full">
              <h3 className="font-heading text-lg font-bold">ادعُ أصدقاءك</h3>
              <p className="mt-1 text-sm text-gray-500">كودك: {user.referralCode}</p>
            </Card>
          </Link>
          <Link href="/subscription">
            <Card hover className="h-full">
              <h3 className="font-heading text-lg font-bold">اشتراكي</h3>
              <p className="mt-1 text-sm text-gray-500">حالة الاشتراك</p>
            </Card>
          </Link>
          {(user.role === "TEACHER" || user.role === "ADMIN") && (
            <Link href="/teacher/dashboard">
              <Card hover className="h-full border-orbit-purple/20">
                <h3 className="font-heading text-lg font-bold text-orbit-purple">لوحة المدرس</h3>
                <p className="mt-1 text-sm text-gray-500">إدارة الكورسات</p>
              </Card>
            </Link>
          )}
          {user.role === "ADMIN" && (
            <Link href="/admin/dashboard">
              <Card hover className="h-full border-red-200">
                <h3 className="font-heading text-lg font-bold text-red-600">لوحة الأدمن</h3>
                <p className="mt-1 text-sm text-gray-500">إدارة المنصة</p>
              </Card>
            </Link>
          )}
        </div>

        <button
          onClick={() => logout().then(() => router.push("/"))}
          className="mt-8 text-sm text-gray-500 hover:text-red-500"
        >
          تسجيل الخروج
        </button>
      </main>
      <Footer />
    </>
  );
}
