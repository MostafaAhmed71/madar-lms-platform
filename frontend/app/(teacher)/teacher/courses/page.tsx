"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { teacherApi, TeacherCourse } from "@/lib/api/teacher";

export default function TeacherCoursesPage() {
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [courses, setCourses] = useState<TeacherCourse[]>([]);

  useEffect(() => {
    if (!ready || !accessToken) return;
    teacherApi.courses(accessToken).then((d) => setCourses(d.courses));
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <TeacherShell>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-orbit-purple">كورساتي</h1>
        <Link href="/teacher/courses/new">
          <Button variant="cta"><Plus className="h-4 w-4" /> كورس جديد</Button>
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {courses.length === 0 ? (
          <Card className="text-center text-gray-500">لا توجد كورسات بعد</Card>
        ) : (
          courses.map((course) => (
            <Card key={course.id} hover>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading text-lg font-bold">{course.titleAr}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {course._count.lessons} درس • {course._count.questions} سؤال • {course._count.exams} اختبار
                  </p>
                  <div className="mt-2 flex gap-2 text-xs">
                    <span className={`rounded-full px-2 py-0.5 ${course.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100"}`}>
                      {course.isPublished ? "منشور" : "مسودة"}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 ${course.isApproved ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {course.isApproved ? "معتمد" : "بانتظار الموافقة"}
                    </span>
                  </div>
                </div>
                <Link href={`/teacher/courses/${course.id}`}>
                  <Button size="sm">إدارة</Button>
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>
    </TeacherShell>
  );
}
