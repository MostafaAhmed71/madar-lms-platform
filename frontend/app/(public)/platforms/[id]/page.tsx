"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Monitor, ArrowLeft, Check } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { platformsApi } from "@/lib/api/admin";
import { useAuthStore } from "@/lib/store/auth";

export default function PlatformDetailPage() {
  const { id } = useParams<{ id: string }>();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [platform, setPlatform] = useState<{
    titleAr: string;
    description: string;
    features: string[];
  } | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", studentCount: 50, notes: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    platformsApi.get(id).then((d) => setPlatform(d.platform));
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await platformsApi.request(id, form, accessToken || undefined);
      setMsg("تم إرسال طلبك بنجاح!");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <Link href="/platforms" className="inline-flex items-center gap-1 text-sm text-orbit-purple hover:underline">
          <ArrowLeft className="h-4 w-4" /> العودة
        </Link>

        {!platform ? (
          <p className="mt-8 text-center text-gray-500">جاري التحميل...</p>
        ) : (
          <>
            <div className="mt-6 flex h-48 items-center justify-center rounded-card-lg bg-hero-gradient">
              <Monitor className="h-20 w-20 text-white/80" />
            </div>
            <h1 className="mt-6 font-heading text-3xl font-bold">{platform.titleAr}</h1>
            <p className="mt-4 text-gray-600">{platform.description}</p>
            <ul className="mt-6 space-y-2">
              {platform.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-growth-green" /> {f}
                </li>
              ))}
            </ul>

            <Card className="mt-10">
              <h2 className="font-heading text-xl font-bold">طلب عرض</h2>
              <form onSubmit={submit} className="mt-4 space-y-4">
                <Input label="الاسم" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <Input label="الجوال" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required dir="ltr" />
                <Input label="عدد الطلاب" type="number" value={form.studentCount} onChange={(e) => setForm({ ...form, studentCount: +e.target.value })} />
                <textarea
                  className="w-full rounded-card border p-3 text-sm"
                  placeholder="ملاحظات (اختياري)"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
                {msg && <p className="text-sm text-orbit-purple">{msg}</p>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "جاري الإرسال..." : "إرسال الطلب"}
                </Button>
              </form>
            </Card>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
