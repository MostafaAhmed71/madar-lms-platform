import Link from "next/link";
import { BookOpen, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CourseListItem } from "@/lib/api/courses";

const categoryLabels: Record<string, string> = {
  QUDURAT: "قدرات",
  TAHSILI: "تحصيلي",
};

interface CourseCardProps {
  course: CourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Card hover className="flex h-full flex-col">
      <div className="flex h-40 items-center justify-center rounded-card bg-hero-gradient">
        <BookOpen className="h-16 w-16 text-white/80" strokeWidth={1.5} />
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <span className="inline-block w-fit rounded-full bg-orbit-purple/10 px-3 py-0.5 text-xs font-medium text-orbit-purple">
          {categoryLabels[course.category] || course.category}
        </span>

        <h3 className="mt-2 font-heading text-lg font-bold text-space-black line-clamp-2">
          {course.titleAr}
        </h3>

        <p className="mt-2 flex-1 text-sm text-gray-500 line-clamp-2">
          {course.description}
        </p>

        <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {course._count.lessons} درس
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {course._count.enrollments} طالب
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stellar-gray pt-4">
          <span className="font-heading text-lg font-bold text-orbit-purple">
            {course.isFree ? "مجاني" : `${course.price} ر.س`}
          </span>
          <Link href={`/courses/${course.id}`}>
            <Button size="sm">التفاصيل</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function CourseCardSkeleton() {
  return (
    <Card className="animate-pulse">
      <div className="h-40 rounded-card bg-gray-200" />
      <div className="mt-4 h-4 w-16 rounded bg-gray-200" />
      <div className="mt-3 h-5 w-3/4 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-full rounded bg-gray-200" />
    </Card>
  );
}
