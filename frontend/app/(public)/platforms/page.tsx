import Link from "next/link";
import { Monitor } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getPlatforms() {
  try {
    const res = await fetch(`${API_URL}/api/platforms`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.platforms ?? [];
  } catch {
    return [];
  }
}

export const metadata = { title: "المنصات التعليمية | مدار" };

export default async function PlatformsPage() {
  const platforms = await getPlatforms();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-heading text-4xl font-bold text-orbit-purple text-center">منصات للبيع</h1>
        <p className="mt-3 text-center text-gray-500">حلول تعليمية متكاملة للمدارس ومراكز التدريب</p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {platforms.map((p: { id: string; titleAr: string; description: string; features: string[] }) => (
            <Card key={p.id} hover className="flex flex-col">
              <div className="flex h-32 items-center justify-center rounded-card bg-hero-gradient">
                <Monitor className="h-16 w-16 text-white/80" />
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold">{p.titleAr}</h3>
              <p className="mt-2 flex-1 text-sm text-gray-500 line-clamp-3">{p.description}</p>
              <Link href={`/platforms/${p.id}`} className="mt-4">
                <Button className="w-full">التفاصيل والطلب</Button>
              </Link>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
