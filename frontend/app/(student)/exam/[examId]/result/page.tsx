"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Trophy, XCircle, CheckCircle } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { examApi } from "@/lib/api/exam";

export default function ExamResultPage() {
  const { examId } = useParams<{ examId: string }>();
  const { accessToken, ready } = useRequireAuth();
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    passScore: number;
    examTitle: string;
    review: { text: string; selected: string; correct: string; isCorrect: boolean; explanation: string | null }[];
  } | null>(null);

  useEffect(() => {
    const cached = sessionStorage.getItem(`exam-result-${examId}`);
    if (cached) {
      setResult(JSON.parse(cached));
      return;
    }
    if (!ready || !accessToken) return;
    examApi.result(accessToken, examId).then(setResult);
  }, [ready, accessToken, examId]);

  if (!result) return <div className="p-12 text-center">جاري التحميل...</div>;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="text-center">
          {result.passed ? (
            <Trophy className="mx-auto h-16 w-16 text-solar-gold" />
          ) : (
            <XCircle className="mx-auto h-16 w-16 text-red-400" />
          )}
          <h1 className="mt-4 font-heading text-3xl font-bold">
            {result.passed ? "مبروك! اجتزت الاختبار 🎉" : "لم تجتز هذه المرة"}
          </h1>
          <p className="mt-2 text-2xl font-bold text-orbit-purple">{Math.round(result.score)}%</p>
          <p className="text-sm text-gray-500">الحد الأدنى: {result.passScore}%</p>
        </div>

        <h2 className="mt-10 font-heading text-xl font-bold">مراجعة الأخطاء</h2>
        <div className="mt-4 space-y-4">
          {result.review.map((r, i) => (
            <Card key={i} className={r.isCorrect ? "border-green-200" : "border-red-200"}>
              <div className="flex items-start gap-2">
                {r.isCorrect ? (
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-growth-green" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                )}
                <div>
                  <p className="text-sm font-medium">{r.text}</p>
                  {!r.isCorrect && (
                    <p className="mt-1 text-xs text-red-500">
                      إجابتك: {r.selected || "—"} • الصحيحة: {r.correct}
                    </p>
                  )}
                  {r.explanation && (
                    <p className="mt-2 text-xs text-gray-500">{r.explanation}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <Link href="/dashboard"><Button>الرئيسية</Button></Link>
          {!result.passed && (
            <Link href={`/exam/${examId}`}><Button variant="cta">إعادة المحاولة</Button></Link>
          )}
          {result.passed && (
            <Link href="/certificates"><Button variant="cta">الشهادات</Button></Link>
          )}
        </div>
      </main>
    </>
  );
}
