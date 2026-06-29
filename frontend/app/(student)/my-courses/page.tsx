"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { studentApi } from "@/lib/api/student";

interface EnrolledCourse {
  id: string;
  titleAr: string;
  category: string;
  progress: number;
  isCompleted: boolean;
  _count?: { lessons: number };
  teacher?: { name: string };
}

export default function MyCoursesPage() {
  const { accessToken, ready } = useRequireAuth();
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);

  useEffect(() => {
    if (!ready || !accessToken) return;
    studentApi.courses(accessToken).then((d) => setCourses(d.courses));
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">كورساتي</h1>
        {courses.length === 0 ? (
          <Card className="mt-8 text-center">
            <p className="text-gray-500">لم تسجل في أي كورس بعد</p>
            <Link href="/courses" className="mt-4 inline-block">
              <Button>استكشف الكورسات</Button>
            </Link>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <Card key={c.id} hover>
                <h3 className="font-heading font-bold">{c.titleAr}</h3>
                <div className="mt-3 h-2 rounded-full bg-stellar-gray">
                  <div className="h-2 rounded-full bg-orbit-purple" style={{ width: `${c.progress}%` }} />
                </div>
                <p className="mt-2 text-sm text-gray-500">{Math.round(c.progress)}% مكتمل</p>
                <Link href={`/learn/${c.id}`} className="mt-4 block">
                  <Button size="sm" className="w-full">متابعة</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
