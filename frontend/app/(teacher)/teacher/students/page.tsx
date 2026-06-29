"use client";

import { useEffect, useState } from "react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { apiWithAuth } from "@/lib/api/client";

export default function TeacherStudentsPage() {
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [students, setStudents] = useState<{ user: { name: string; phone: string | null }; course: { titleAr: string }; progress: number }[]>([]);

  useEffect(() => {
    if (!ready || !accessToken) return;
    apiWithAuth<{ students: typeof students }>("/api/teacher/students", accessToken)
      .then((d) => setStudents(d.students));
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <TeacherShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">الطلاب</h1>
      <div className="mt-8 space-y-3">
        {students.length === 0 ? (
          <Card className="text-center text-gray-500">لا يوجد طلاب مسجلون بعد</Card>
        ) : (
          students.map((s, i) => (
            <Card key={i}>
              <p className="font-medium">{s.user.name}</p>
              <p className="text-sm text-gray-500">{s.course.titleAr} • {Math.round(s.progress)}%</p>
            </Card>
          ))
        )}
      </div>
    </TeacherShell>
  );
}
