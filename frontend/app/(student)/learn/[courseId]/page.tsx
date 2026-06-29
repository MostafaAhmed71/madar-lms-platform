"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle, Lock, PlayCircle, ClipboardList } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { studentApi } from "@/lib/api/student";

interface LessonItem {
  id: string;
  titleAr: string;
  order: number;
  completed: boolean;
  hasAccess: boolean;
  accessReason: string | null;
}

export default function LearnCoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { accessToken, ready } = useRequireAuth();
  const [data, setData] = useState<{
    course: { titleAr: string; description: string };
    lessons: LessonItem[];
    exams: { id: string; titleAr: string; order: number }[];
    progress: number;
  } | null>(null);

  useEffect(() => {
    if (!ready || !accessToken) return;
    studentApi.getCourse(accessToken, courseId).then(setData);
  }, [ready, accessToken, courseId]);

  if (!ready || !data) return <div className="p-12 text-center">جاري التحميل...</div>;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-heading text-3xl font-bold text-orbit-purple">{data.course.titleAr}</h1>
        <div className="mt-4 h-2 rounded-full bg-stellar-gray">
          <div className="h-2 rounded-full bg-growth-green" style={{ width: `${data.progress}%` }} />
        </div>
        <p className="mt-1 text-sm text-gray-500">{Math.round(data.progress)}% مكتمل</p>

        <h2 className="mt-8 font-heading text-xl font-bold">الدروس</h2>
        <div className="mt-4 space-y-2">
          {data.lessons.map((lesson) => (
            <Card key={lesson.id} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {lesson.completed ? (
                  <CheckCircle className="h-5 w-5 text-growth-green" />
                ) : lesson.hasAccess ? (
                  <PlayCircle className="h-5 w-5 text-orbit-purple" />
                ) : (
                  <Lock className="h-5 w-5 text-gray-300" />
                )}
                <div>
                  <p className="font-medium">{lesson.order}. {lesson.titleAr}</p>
                  {!lesson.hasAccess && lesson.accessReason && (
                    <p className="text-xs text-red-400">{lesson.accessReason}</p>
                  )}
                </div>
              </div>
              {lesson.hasAccess ? (
                <Link href={`/learn/${courseId}/${lesson.id}`}>
                  <Button size="sm">{lesson.completed ? "مراجعة" : "ابدأ"}</Button>
                </Link>
              ) : (
                <Link href="/pricing"><Button size="sm" variant="outline">ترقية</Button></Link>
              )}
            </Card>
          ))}
        </div>

        {data.exams.length > 0 && (
          <>
            <h2 className="mt-8 font-heading text-xl font-bold">الاختبارات</h2>
            <div className="mt-4 space-y-2">
              {data.exams.map((exam) => (
                <Card key={exam.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ClipboardList className="h-5 w-5 text-solar-gold" />
                    <span>{exam.order}. {exam.titleAr}</span>
                  </div>
                  <Link href={`/exam/${exam.id}`}>
                    <Button size="sm" variant="cta">اختبار</Button>
                  </Link>
                </Card>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
