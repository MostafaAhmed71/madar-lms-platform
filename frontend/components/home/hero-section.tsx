"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="bg-hero-gradient px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="font-heading text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
        >
          مدارك تبدأ هنا
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-6 text-lg text-white/90 sm:text-xl"
        >
          منصة تعليمية متخصصة في القدرات العامة والتحصيلي للطلاب السعوديين
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link href="/register">
            <Button variant="cta" size="lg">
              ابدأ تجربتك المجانية
            </Button>
          </Link>
          <Link href="/courses">
            <Button
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-orbit-purple"
            >
              تصفح الكورسات
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
