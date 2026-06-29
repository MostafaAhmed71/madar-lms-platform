"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { examApi, ExamQuestion } from "@/lib/api/exam";

export default function ExamPage() {
  const { examId } = useParams<{ examId: string }>();
  const router = useRouter();
  const { accessToken, ready } = useRequireAuth();
  const [exam, setExam] = useState<{ titleAr: string; duration: number; passScore: number } | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!ready || !accessToken) return;
    examApi.get(accessToken, examId).then((d) => {
      setExam(d.exam as typeof exam);
      setQuestions(d.questions);
    }).catch(() => router.push("/dashboard"));
  }, [ready, accessToken, examId, router]);

  const handleSubmit = async () => {
    if (!accessToken) return;
    setSubmitting(true);
    try {
      const result = await examApi.submit(accessToken, examId, answers);
      sessionStorage.setItem(`exam-result-${examId}`, JSON.stringify(result));
      router.push(`/exam/${examId}/result`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready || !exam) return <div className="p-12 text-center">جاري التحميل...</div>;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-heading text-2xl font-bold text-orbit-purple">{exam.titleAr}</h1>
        <p className="mt-2 text-sm text-gray-500">{exam.duration} دقيقة • اجتياز {exam.passScore}%</p>

        <div className="mt-8 space-y-6">
          {questions.map((q, i) => (
            <Card key={q.id}>
              <p className="font-medium">{i + 1}. {q.text}</p>
              <div className="mt-4 space-y-2">
                {(["A", "B", "C", "D"] as const).map((opt) => {
                  const label = q[`option${opt}` as keyof ExamQuestion] as string | null;
                  if (!label) return null;
                  return (
                    <label key={opt} className="flex cursor-pointer items-center gap-3 rounded-card border p-3 hover:bg-stellar-gray">
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                      />
                      <span>{opt}) {label}</span>
                    </label>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>

        <Button className="mt-8 w-full" variant="cta" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "جاري التصحيح..." : "إنهاء الاختبار"}
        </Button>
      </main>
    </>
  );
}
