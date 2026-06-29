"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

export default function AdminReportsPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [data, setData] = useState<{
    newUsers: number;
    newEnrollments: number;
    examAttempts: number;
    topCourses: { titleAr: string; _count: { enrollments: number } }[];
  } | null>(null);

  useEffect(() => {
    if (!ready || !accessToken) return;
    adminApi.reports(accessToken).then(setData);
  }, [ready, accessToken]);

  if (!ready || !data) return null;

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">التقارير — 30 يوم</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card><p className="text-2xl font-bold">{data.newUsers}</p><p className="text-sm text-gray-500">مستخدمون جدد</p></Card>
        <Card><p className="text-2xl font-bold">{data.newEnrollments}</p><p className="text-sm text-gray-500">تسجيلات كورس</p></Card>
        <Card><p className="text-2xl font-bold">{data.examAttempts}</p><p className="text-sm text-gray-500">محاولات اختبار</p></Card>
      </div>
      <h2 className="mt-8 font-bold">أكثر الكورسات</h2>
      <div className="mt-4 space-y-2">
        {data.topCourses.map((c, i) => (
          <Card key={i} className="flex justify-between">
            <span>{c.titleAr}</span>
            <span className="text-gray-500">{c._count.enrollments} طالب</span>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
