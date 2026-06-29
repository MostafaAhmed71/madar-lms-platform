"use client";

import { motion } from "framer-motion";
import { BookOpen, Target, Trophy, LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: BookOpen,
    title: "كورسات شاملة",
    description: "محتوى متكامل للقدرات والتحصيلي",
  },
  {
    icon: Target,
    title: "اختبارات تفاعلية",
    description: "تدريب مستمر مع مراجعة الأخطاء",
  },
  {
    icon: Trophy,
    title: "شهادات معتمدة",
    description: "شهادة رقمية عند إتمام الكورس",
  },
];

export function FeaturesSection() {
  return (
    <section className="bg-stellar-gray px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-heading text-center text-3xl font-bold text-orbit-purple">
          لماذا مدار؟
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card hover className="h-full text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-card bg-hero-gradient">
                  <feature.icon className="h-7 w-7 text-white" strokeWidth={2} />
                </div>
                <h3 className="mt-4 font-heading text-xl font-bold text-space-black">
                  {feature.title}
                </h3>
                <p className="mt-2 text-gray-600">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
