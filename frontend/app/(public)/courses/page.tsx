import { getCourses } from "@/lib/api/server";
import { CoursesPageClient } from "@/components/courses/courses-page-client";

export const metadata = {
  title: "الكورسات | مدار التعليمية",
};

export default async function CoursesPage() {
  const courses = await getCourses();
  return <CoursesPageClient courses={courses} />;
}
