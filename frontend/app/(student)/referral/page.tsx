"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { studentApi } from "@/lib/api/student";

export default function ReferralPage() {
  const { accessToken, ready } = useRequireAuth();
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!ready || !accessToken) return;
    studentApi.referral(accessToken).then((d) => setCode(d.referralCode));
  }, [ready, accessToken]);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!ready) return null;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-lg px-4 py-12 text-center">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">ادعُ أصدقاءك</h1>
        <p className="mt-3 text-gray-500">شارك كود الدعوة واحصل على خصم 10% لصديقك</p>
        <Card className="mt-8">
          <p className="text-sm text-gray-500">كود الدعوة</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-widest text-orbit-purple">{code}</p>
          <Button className="mt-4" onClick={copy}>{copied ? "تم النسخ ✓" : "نسخ الكود"}</Button>
        </Card>
      </main>
      <Footer />
    </>
  );
}
