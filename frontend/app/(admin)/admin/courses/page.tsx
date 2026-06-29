"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

interface Course {
  id: string;
  titleAr: string;
  isApproved: boolean;
  isPublished: boolean;
  teacher: { name: string };
}

export default function AdminCoursesPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [courses, setCourses] = useState<Course[]>([]);

  const load = () => {
    if (!accessToken) return;
    adminApi.courses(accessToken).then((d) => setCourses(d.courses));
  };

  useEffect(() => {
    if (ready && accessToken) load();
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">اعتماد الكورسات</h1>
      <div className="mt-6 space-y-3">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{course.titleAr}</p>
              <p className="text-sm text-gray-500">المدرس: {course.teacher.name}</p>
            </div>
            <div className="flex gap-2">
              {!course.isApproved ? (
                <Button size="sm" onClick={() => accessToken && adminApi.approveCourse(accessToken, course.id).then(load)}>
                  اعتماد
                </Button>
              ) : (
                <span className="text-sm text-growth-green">معتمد ✓</span>
              )}
              {course.isApproved && (
                <Button size="sm" variant="outline" onClick={() => accessToken && adminApi.rejectCourse(accessToken, course.id).then(load)}>
                  إلغاء
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
