"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { teacherApi } from "@/lib/api/teacher";
import { cn } from "@/lib/utils";

type Tab = "lessons" | "questions" | "exams" | "settings";

interface Lesson {
  id: string;
  titleAr: string;
  type: string;
  order: number;
  videoUrl: string | null;
  pdfUrl: string | null;
  duration: number | null;
}

interface Question {
  id: string;
  text: string;
  type: string;
  correctAnswer: string;
}

interface Exam {
  id: string;
  titleAr: string;
  duration: number;
  order: number;
  questionIds: string[];
}

export default function TeacherCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [tab, setTab] = useState<Tab>("lessons");
  const [course, setCourse] = useState<{
    titleAr: string;
    isPublished: boolean;
    lessons: Lesson[];
    questions: Question[];
    exams: Exam[];
  } | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    const data = await teacherApi.getCourse(accessToken, id);
    setCourse(data.course as typeof course);
  }, [accessToken, id]);

  useEffect(() => {
    if (ready && accessToken) load();
  }, [ready, accessToken, load]);

  const [lessonForm, setLessonForm] = useState({
    titleAr: "", type: "VIDEO", order: 1, videoUrl: "", pdfUrl: "", duration: 15,
  });
  const [questionForm, setQuestionForm] = useState({
    text: "", type: "MCQ", optionA: "", optionB: "", optionC: "", optionD: "",
    correctAnswer: "A", explanation: "",
  });
  const [examForm, setExamForm] = useState({
    titleAr: "", duration: 30, order: 1, passScore: 85, questionIds: [] as string[],
  });
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleUpload = async (file: File, type: "video" | "pdf") => {
    if (!accessToken) return;
    setUploading(true);
    try {
      const { url } = await teacherApi.uploadFile(accessToken, file, type);
      if (type === "video") setLessonForm((f) => ({ ...f, videoUrl: url }));
      else setLessonForm((f) => ({ ...f, pdfUrl: url }));
      setMsg("تم الرفع بنجاح");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "فشل الرفع");
    } finally {
      setUploading(false);
    }
  };

  const addLesson = async () => {
    if (!accessToken) return;
    await teacherApi.createLesson(accessToken, id, lessonForm);
    setLessonForm({ titleAr: "", type: "VIDEO", order: (course?.lessons.length || 0) + 1, videoUrl: "", pdfUrl: "", duration: 15 });
    load();
  };

  const addQuestion = async () => {
    if (!accessToken) return;
    await teacherApi.createQuestion(accessToken, id, questionForm);
    setQuestionForm({ text: "", type: "MCQ", optionA: "", optionB: "", optionC: "", optionD: "", correctAnswer: "A", explanation: "" });
    load();
  };

  const addExam = async () => {
    if (!accessToken || examForm.questionIds.length === 0) {
      setMsg("اختر أسئلة للاختبار");
      return;
    }
    await teacherApi.createExam(accessToken, id, examForm);
    setExamForm({ titleAr: "", duration: 30, order: (course?.exams.length || 0) + 1, passScore: 85, questionIds: [] });
    load();
  };

  const togglePublish = async () => {
    if (!accessToken || !course) return;
    await teacherApi.updateCourse(accessToken, id, { isPublished: !course.isPublished });
    load();
  };

  if (!ready || !course) return <div className="p-12 text-center">جاري التحميل...</div>;

  const tabs: { key: Tab; label: string }[] = [
    { key: "lessons", label: "الدروس" },
    { key: "questions", label: "بنك الأسئلة" },
    { key: "exams", label: "الاختبارات" },
    { key: "settings", label: "الإعدادات" },
  ];

  return (
    <TeacherShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold text-orbit-purple">{course.titleAr}</h1>
        <Button variant={course.isPublished ? "outline" : "cta"} onClick={togglePublish}>
          {course.isPublished ? "إلغاء النشر" : "نشر الكورس"}
        </Button>
      </div>

      <div className="mt-6 flex gap-2 border-b">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px",
              tab === t.key ? "border-orbit-purple text-orbit-purple" : "border-transparent text-gray-500"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && <p className="mt-4 text-sm text-growth-green">{msg}</p>}

      {tab === "lessons" && (
        <div className="mt-6 space-y-6">
          <Card>
            <h3 className="font-bold">إضافة درس</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input label="العنوان" value={lessonForm.titleAr} onChange={(e) => setLessonForm({ ...lessonForm, titleAr: e.target.value })} />
              <Input label="الترتيب" type="number" value={lessonForm.order} onChange={(e) => setLessonForm({ ...lessonForm, order: +e.target.value })} />
              <select className="rounded-card border px-3 py-2" value={lessonForm.type} onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}>
                <option value="VIDEO">فيديو</option>
                <option value="PDF">PDF</option>
                <option value="BOTH">فيديو + PDF</option>
              </select>
              <Input label="المدة (دقيقة)" type="number" value={lessonForm.duration || ""} onChange={(e) => setLessonForm({ ...lessonForm, duration: +e.target.value })} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <label className="cursor-pointer">
                <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "video")} />
                <span className="inline-flex items-center gap-2 rounded-card border px-4 py-2 text-sm hover:bg-stellar-gray">
                  <Upload className="h-4 w-4" /> رفع فيديو {uploading && "..."}
                </span>
              </label>
              <label className="cursor-pointer">
                <input type="file" accept="application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "pdf")} />
                <span className="inline-flex items-center gap-2 rounded-card border px-4 py-2 text-sm hover:bg-stellar-gray">
                  <Upload className="h-4 w-4" /> رفع PDF
                </span>
              </label>
            </div>
            {(lessonForm.videoUrl || lessonForm.pdfUrl) && (
              <p className="mt-2 text-xs text-gray-500">تم رفع الملفات ✓</p>
            )}
            <Button className="mt-4" onClick={addLesson}>إضافة الدرس</Button>
          </Card>
          {course.lessons.map((l) => (
            <Card key={l.id} className="flex justify-between">
              <div>
                <p className="font-medium">{l.order}. {l.titleAr}</p>
                <p className="text-xs text-gray-500">{l.type} {l.duration && `• ${l.duration} د`}</p>
              </div>
              <button onClick={() => accessToken && teacherApi.deleteLesson(accessToken, l.id).then(load)}>
                <Trash2 className="h-4 w-4 text-red-400" />
              </button>
            </Card>
          ))}
        </div>
      )}

      {tab === "questions" && (
        <div className="mt-6 space-y-6">
          <Card>
            <h3 className="font-bold">إضافة سؤال</h3>
            <textarea className="mt-3 w-full rounded-card border p-3" rows={2} placeholder="نص السؤال" value={questionForm.text} onChange={(e) => setQuestionForm({ ...questionForm, text: e.target.value })} />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Input placeholder="أ" value={questionForm.optionA} onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })} />
              <Input placeholder="ب" value={questionForm.optionB} onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })} />
              <Input placeholder="ج" value={questionForm.optionC} onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })} />
              <Input placeholder="د" value={questionForm.optionD} onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })} />
            </div>
            <select className="mt-3 rounded-card border px-3 py-2" value={questionForm.correctAnswer} onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}>
              <option value="A">الإجابة: أ</option>
              <option value="B">الإجابة: ب</option>
              <option value="C">الإجابة: ج</option>
              <option value="D">الإجابة: د</option>
            </select>
            <Button className="mt-4" onClick={addQuestion}>إضافة السؤال</Button>
          </Card>
          {course.questions.map((q) => (
            <Card key={q.id} className="flex justify-between gap-4">
              <p className="text-sm">{q.text}</p>
              <button onClick={() => accessToken && teacherApi.deleteQuestion(accessToken, q.id).then(load)}>
                <Trash2 className="h-4 w-4 shrink-0 text-red-400" />
              </button>
            </Card>
          ))}
        </div>
      )}

      {tab === "exams" && (
        <div className="mt-6 space-y-6">
          <Card>
            <h3 className="font-bold">إنشاء اختبار</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input label="العنوان" value={examForm.titleAr} onChange={(e) => setExamForm({ ...examForm, titleAr: e.target.value })} />
              <Input label="المدة (د)" type="number" value={examForm.duration} onChange={(e) => setExamForm({ ...examForm, duration: +e.target.value })} />
              <Input label="الترتيب" type="number" value={examForm.order} onChange={(e) => setExamForm({ ...examForm, order: +e.target.value })} />
              <Input label="نسبة الاجتياز %" type="number" value={examForm.passScore} onChange={(e) => setExamForm({ ...examForm, passScore: +e.target.value })} />
            </div>
            <p className="mt-4 text-sm font-medium">اختر الأسئلة:</p>
            <div className="mt-2 max-h-48 space-y-2 overflow-y-auto">
              {course.questions.map((q) => (
                <label key={q.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={examForm.questionIds.includes(q.id)}
                    onChange={(e) => {
                      setExamForm((f) => ({
                        ...f,
                        questionIds: e.target.checked
                          ? [...f.questionIds, q.id]
                          : f.questionIds.filter((x) => x !== q.id),
                      }));
                    }}
                  />
                  {q.text.slice(0, 80)}...
                </label>
              ))}
            </div>
            <Button className="mt-4" onClick={addExam}>إنشاء الاختبار</Button>
          </Card>
          {course.exams.map((ex) => (
            <Card key={ex.id}>
              <p className="font-medium">{ex.order}. {ex.titleAr}</p>
              <p className="text-xs text-gray-500">{ex.duration} د • {(ex.questionIds as string[]).length} سؤال</p>
            </Card>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <Card className="mt-6">
          <p className="text-sm text-gray-500">موافقة الأدمن مطلوبة لظهور الكورس للطلاب.</p>
          <p className="mt-2 text-sm">الدروس: {course.lessons.length} • الأسئلة: {course.questions.length} • الاختبارات: {course.exams.length}</p>
        </Card>
      )}
    </TeacherShell>
  );
}
