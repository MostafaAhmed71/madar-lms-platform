"use client";

import { useEffect, useState } from "react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { apiWithAuth } from "@/lib/api/client";

export default function TeacherEarningsPage() {
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [earnings, setEarnings] = useState<{ amount: number; status: string; course: { titleAr: string } }[]>([]);

  useEffect(() => {
    if (!ready || !accessToken) return;
    apiWithAuth<{ earnings: typeof earnings }>("/api/teacher/earnings", accessToken)
      .then((d) => setEarnings(d.earnings));
  }, [ready, accessToken]);

  if (!ready) return null;

  const total = earnings.reduce((s, e) => s + e.amount, 0);

  return (
    <TeacherShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">الأرباح</h1>
      <Card className="mt-6">
        <p className="text-sm text-gray-500">إجمالي الأرباح</p>
        <p className="font-heading text-3xl font-bold text-orbit-purple">{total.toFixed(2)} ر.س</p>
      </Card>
      <div className="mt-6 space-y-3">
        {earnings.map((e, i) => (
          <Card key={i} className="flex justify-between">
            <span>{e.course.titleAr}</span>
            <span className="font-medium">{e.amount} ر.س <span className="text-xs text-gray-400">({e.status})</span></span>
          </Card>
        ))}
      </div>
    </TeacherShell>
  );
}
