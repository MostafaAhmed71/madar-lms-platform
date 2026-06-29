"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, CheckCircle } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { studentApi, mediaUrl } from "@/lib/api/student";

export default function LessonPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const router = useRouter();
  const { accessToken, ready } = useRequireAuth();
  const [lesson, setLesson] = useState<{
    id: string;
    titleAr: string;
    type: string;
    videoUrl: string | null;
    pdfUrl: string | null;
    courseTitle: string;
    completed: boolean;
  } | null>(null);
  const [nav, setNav] = useState<{ id: string; titleAr: string; order: number }[]>([]);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (!ready || !accessToken) return;
    studentApi.getLesson(accessToken, lessonId).then((d) => {
      setLesson(d.lesson);
      setNav(d.navigation);
    }).catch(() => router.push(`/learn/${courseId}`));
  }, [ready, accessToken, lessonId, courseId, router]);

  const currentIdx = nav.findIndex((n) => n.id === lessonId);
  const prev = nav[currentIdx - 1];
  const next = nav[currentIdx + 1];

  const handleComplete = async () => {
    if (!accessToken) return;
    setCompleting(true);
    await studentApi.completeLesson(accessToken, lessonId);
    setLesson((l) => l ? { ...l, completed: true } : l);
    setCompleting(false);
    if (next) router.push(`/learn/${courseId}/${next.id}`);
    else router.push(`/learn/${courseId}`);
  };

  if (!ready || !lesson) return <div className="p-12 text-center">جاري التحميل...</div>;

  const videoSrc = mediaUrl(lesson.videoUrl);
  const pdfSrc = mediaUrl(lesson.pdfUrl);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link href={`/learn/${courseId}`} className="text-sm text-orbit-purple hover:underline">
          ← {lesson.courseTitle}
        </Link>
        <h1 className="mt-4 font-heading text-2xl font-bold">{lesson.titleAr}</h1>

        {(lesson.type === "VIDEO" || lesson.type === "BOTH") && videoSrc && (
          <div className="mt-6 overflow-hidden rounded-card-lg bg-black">
            <video controls className="w-full" src={videoSrc} />
          </div>
        )}

        {(lesson.type === "PDF" || lesson.type === "BOTH") && pdfSrc && (
          <Card className="mt-6">
            <a href={pdfSrc} target="_blank" rel="noopener noreferrer" className="text-orbit-purple hover:underline">
              📄 فتح ملف PDF
            </a>
          </Card>
        )}

        {!videoSrc && !pdfSrc && (
          <Card className="mt-6 text-center text-gray-500">
            المحتوى قيد الإعداد من قبل المدرس
          </Card>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            {prev && (
              <Link href={`/learn/${courseId}/${prev.id}`}>
                <Button variant="outline" size="sm"><ChevronRight className="h-4 w-4" /> السابق</Button>
              </Link>
            )}
            {next && (
              <Link href={`/learn/${courseId}/${next.id}`}>
                <Button variant="outline" size="sm">التالي <ChevronLeft className="h-4 w-4" /></Button>
              </Link>
            )}
          </div>
          <Button
            variant={lesson.completed ? "outline" : "cta"}
            onClick={handleComplete}
            disabled={completing || lesson.completed}
          >
            {lesson.completed ? (
              <><CheckCircle className="h-4 w-4" /> مكتمل</>
            ) : completing ? "جاري الحفظ..." : "إتمام الدرس"}
          </Button>
        </div>
      </main>
    </>
  );
}
