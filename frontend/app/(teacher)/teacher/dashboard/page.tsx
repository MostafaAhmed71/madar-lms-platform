"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, Users, Wallet } from "lucide-react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { teacherApi } from "@/lib/api/teacher";

export default function TeacherDashboardPage() {
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [stats, setStats] = useState({ courses: 0, totalEarnings: 0, students: 0 });

  useEffect(() => {
    if (!ready || !accessToken) return;
    teacherApi.dashboard(accessToken).then((d) => setStats(d.stats));
  }, [ready, accessToken]);

  if (!ready) return <div className="p-12 text-center text-gray-500">جاري التحميل...</div>;

  const items = [
    { label: "الكورسات", value: stats.courses, icon: BookOpen },
    { label: "الطلاب", value: stats.students, icon: Users },
    { label: "الأرباح (ر.س)", value: stats.totalEarnings, icon: Wallet },
  ];

  return (
    <TeacherShell>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-orbit-purple">لوحة التحكم</h1>
        <Link href="/teacher/courses/new">
          <Button variant="cta"><Plus className="h-4 w-4" /> كورس جديد</Button>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <Card key={item.label}>
            <div className="flex items-center gap-3">
              <item.icon className="h-8 w-8 text-orbit-purple" />
              <div>
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-sm text-gray-500">{item.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </TeacherShell>
  );
}
