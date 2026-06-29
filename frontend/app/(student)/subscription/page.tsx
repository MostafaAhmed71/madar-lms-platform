"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { subscriptionApi } from "@/lib/api/admin";

export default function SubscriptionPage() {
  const { accessToken, ready } = useRequireAuth();
  const [data, setData] = useState<{
    subscription: { plan: { nameAr: string }; endDate: string } | null;
    pendingRequest: { plan: { nameAr: string } } | null;
    trial: { isTrial: boolean; trialEndsAt: string | null };
  } | null>(null);

  useEffect(() => {
    if (!ready || !accessToken) return;
    subscriptionApi.me(accessToken).then(setData);
  }, [ready, accessToken]);

  if (!ready || !data) return null;

  const trialDays = data.trial.trialEndsAt
    ? Math.max(0, Math.ceil((new Date(data.trial.trialEndsAt).getTime() - Date.now()) / 86400000))
    : 0;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-lg px-4 py-12">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">اشتراكي</h1>

        {data.subscription ? (
          <Card className="mt-8">
            <p className="text-sm text-gray-500">الخطة الحالية</p>
            <p className="font-heading text-xl font-bold">{data.subscription.plan.nameAr}</p>
            <p className="mt-2 text-sm text-gray-500">
              ينتهي: {new Date(data.subscription.endDate).toLocaleDateString("ar-SA")}
            </p>
          </Card>
        ) : data.pendingRequest ? (
          <Card className="mt-8 border-solar-gold/30">
            <p className="font-medium">طلب {data.pendingRequest.plan.nameAr} قيد المراجعة</p>
            <p className="mt-2 text-sm text-gray-500">سيتواصل معك فريق مدار قريباً</p>
          </Card>
        ) : data.trial.isTrial ? (
          <Card className="mt-8">
            <p className="font-medium">تجربة مجانية</p>
            <p className="mt-2 text-sm text-gray-500">{trialDays} يوم متبقٍ</p>
            <Link href="/pricing" className="mt-4 inline-block">
              <Button variant="cta">ترقية الاشتراك</Button>
            </Link>
          </Card>
        ) : (
          <Card className="mt-8 text-center">
            <p className="text-gray-500">لا يوجد اشتراك نشط</p>
            <Link href="/pricing" className="mt-4 inline-block">
              <Button>اختر خطة</Button>
            </Link>
          </Card>
        )}
      </main>
      <Footer />
    </>
  );
}
