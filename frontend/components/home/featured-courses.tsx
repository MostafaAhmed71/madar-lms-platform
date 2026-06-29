import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CourseCard } from "@/components/courses/course-card";
import { getCourses } from "@/lib/api/server";
import type { CourseListItem } from "@/lib/api/courses";

export async function FeaturedCoursesSection() {
  const courses: CourseListItem[] = (await getCourses()).slice(0, 3);

  if (courses.length === 0) return null;

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-heading text-3xl font-bold text-orbit-purple">كورسات مميزة</h2>
            <p className="mt-2 text-gray-500">ابدأ بتعلّم القدرات والتحصيلي اليوم</p>
          </div>
          <Link href="/courses" className="hidden sm:block">
            <Button variant="outline">عرض الكل</Button>
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        <div className="mt-8 text-center sm:hidden">
          <Link href="/courses">
            <Button variant="outline">عرض كل الكورسات</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
