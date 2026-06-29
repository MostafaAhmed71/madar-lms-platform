import { notFound } from "next/navigation";
import { BookOpen, Clock, PlayCircle, FileText, ClipboardList } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";
import { getCourse } from "@/lib/api/server";
import { CourseEnrollButton } from "@/components/courses/course-enroll-button";

const categoryLabels: Record<string, string> = {
  QUDURAT: "قدرات",
  TAHSILI: "تحصيلي",
};

const lessonTypeIcons: Record<string, typeof PlayCircle> = {
  VIDEO: PlayCircle,
  PDF: FileText,
  BOTH: BookOpen,
};

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props) {
  const course = await getCourse(params.id);
  return { title: course ? `${course.titleAr} | مدار` : "كورس | مدار" };
}

export default async function CourseDetailPage({ params }: Props) {
  const course = await getCourse(params.id);
  if (!course) notFound();

  return (
    <>
      <Header />
      <main>
        <section className="bg-hero-gradient px-4 py-16 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <span className="rounded-full bg-white/20 px-3 py-1 text-sm">
              {categoryLabels[course.category]}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">
              {course.titleAr}
            </h1>
            <p className="mt-4 text-white/90">{course.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/80">
              <span>المدرس: {course.teacher.name}</span>
              <span>{course.lessons.length} درس</span>
              <span>{course._count.enrollments} طالب مسجل</span>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="font-heading text-xl font-bold text-space-black">محتوى الكورس</h2>
                <div className="mt-4 space-y-2">
                  {course.lessons.map((lesson) => {
                    const Icon = lessonTypeIcons[lesson.type] || BookOpen;
                    return (
                      <div
                        key={lesson.id}
                        className="flex items-center gap-3 rounded-card border border-stellar-gray bg-white p-4"
                      >
                        <Icon className="h-5 w-5 text-orbit-purple" />
                        <div className="flex-1">
                          <p className="font-medium">{lesson.titleAr}</p>
                          {lesson.duration && (
                            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <Clock className="h-3 w-3" />
                              {lesson.duration} دقيقة
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {course.exams.length > 0 && (
                <div>
                  <h2 className="font-heading text-xl font-bold text-space-black">الاختبارات</h2>
                  <div className="mt-4 space-y-2">
                    {course.exams.map((exam) => (
                      <div
                        key={exam.id}
                        className="flex items-center gap-3 rounded-card border border-stellar-gray bg-white p-4"
                      >
                        <ClipboardList className="h-5 w-5 text-solar-gold" />
                        <div>
                          <p className="font-medium">{exam.titleAr}</p>
                          <p className="text-xs text-gray-400">{exam.duration} دقيقة</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <Card className="sticky top-24">
                <p className="font-heading text-3xl font-bold text-orbit-purple">
                  {course.isFree ? "مجاني" : `${course.price} ر.س`}
                </p>
                <div className="mt-4">
                  <CourseEnrollButton courseId={course.id} isFree={course.isFree} price={course.price} />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
