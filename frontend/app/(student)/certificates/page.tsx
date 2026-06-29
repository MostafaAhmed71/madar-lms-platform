"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { studentApi } from "@/lib/api/student";

export default function CertificatesPage() {
  const { accessToken, ready } = useRequireAuth();
  const [certificates, setCertificates] = useState<{ id: string; issuedAt: string; course: { titleAr: string; category: string } }[]>([]);

  useEffect(() => {
    if (!ready || !accessToken) return;
    studentApi.certificates(accessToken).then((d) => setCertificates(d.certificates));
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">شهاداتي</h1>
        {certificates.length === 0 ? (
          <Card className="mt-8 text-center text-gray-500">
            <Award className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4">أكمل الكورسات واجتز الاختبارات للحصول على الشهادات</p>
            <Link href="/my-courses" className="mt-4 inline-block text-orbit-purple hover:underline">
              كورساتي
            </Link>
          </Card>
        ) : (
          <div className="mt-8 space-y-4">
            {certificates.map((cert) => (
              <Card key={cert.id} className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-card bg-gold-gradient">
                  <Award className="h-7 w-7 text-space-black" />
                </div>
                <div>
                  <p className="font-heading font-bold">{cert.course.titleAr}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(cert.issuedAt).toLocaleDateString("ar-SA")}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
