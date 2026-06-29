"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CourseCard } from "@/components/courses/course-card";
import type { CourseListItem } from "@/lib/api/courses";
import { cn } from "@/lib/utils";

const filters = [
  { value: "ALL", label: "الكل" },
  { value: "QUDURAT", label: "قدرات" },
  { value: "TAHSILI", label: "تحصيلي" },
];

interface CoursesPageProps {
  courses: CourseListItem[];
}

export function CoursesPageClient({ courses }: CoursesPageProps) {
  const [filter, setFilter] = useState("ALL");

  const filtered =
    filter === "ALL" ? courses : courses.filter((c) => c.category === filter);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-bold text-orbit-purple">الكورسات</h1>
          <p className="mt-3 text-gray-500">
            كورسات القدرات والتحصيلي مع أفضل المدرسين
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-colors",
                filter === f.value
                  ? "bg-orbit-purple text-white"
                  : "bg-white text-gray-600 hover:bg-stellar-gray"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-16 text-center text-gray-500">
            <p>لا توجد كورسات حالياً</p>
            <p className="mt-2 text-sm">تأكد من تشغيل الـ Backend وقاعدة البيانات</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
