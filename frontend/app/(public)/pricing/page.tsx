import Link from "next/link";
import { Check } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlanSubscribeButton } from "@/components/pricing/plan-subscribe-button";
import { getPlans } from "@/lib/api/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "الأسعار | مدار التعليمية" };

const features = [
  "وصول لكل الكورسات ضمن الباقة",
  "اختبارات تفاعلية مع مراجعة",
  "شهادات رقمية معتمدة",
  "تجربة مجانية 21 يوماً",
  "دعم فني عبر واتساب",
];

export default async function PricingPage() {
  const plans = await getPlans();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-bold text-orbit-purple">خطط الاشتراك</h1>
          <p className="mt-3 text-gray-500">اطلب اشتراكك — التفعيل يدوياً عبر فريق مدار</p>
        </div>

        {plans.length === 0 ? (
          <div className="mt-16 text-center text-gray-500">الخطط غير متاحة حالياً</div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {plans.map((plan, i) => (
              <Card
                key={plan.id}
                className={cn("relative flex flex-col", i === 1 && "border-orbit-purple ring-2 ring-orbit-purple/20")}
              >
                {i === 1 && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-solar-gold px-4 py-0.5 text-xs font-bold text-space-black">
                    الأكثر شعبية
                  </span>
                )}
                <h3 className="font-heading text-xl font-bold">{plan.nameAr}</h3>
                <div className="mt-4">
                  <span className="font-heading text-4xl font-bold text-orbit-purple">{plan.price}</span>
                  <span className="text-gray-500"> ر.س</span>
                </div>
                <p className="mt-2 text-sm text-gray-500">{plan.duration} يوم • حتى {plan.courseLimit} كورس</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-growth-green" />
                      {f}
                    </li>
                  ))}
                </ul>
                <PlanSubscribeButton planId={plan.id} planName={plan.nameAr} price={plan.price} />
              </Card>
            ))}
          </div>
        )}

        <div className="mt-16 rounded-card-lg bg-stellar-gray p-8 text-center">
          <h2 className="font-heading text-2xl font-bold text-orbit-purple">جرّب مجاناً 21 يوماً</h2>
          <p className="mt-2 text-gray-500">بدون دفع مسبق • إلغاء في أي وقت</p>
          <Link href="/register" className="mt-6 inline-block">
            <Button variant="cta" size="lg">ابدأ التجربة المجانية</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
