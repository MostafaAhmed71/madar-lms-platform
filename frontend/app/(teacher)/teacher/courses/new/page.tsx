"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { teacherApi } from "@/lib/api/teacher";
import { ApiError } from "@/lib/api/client";

const schema = z.object({
  titleAr: z.string().min(3),
  description: z.string().min(10),
  category: z.enum(["QUDURAT", "TAHSILI"]),
  price: z.number().min(0),
  isFree: z.boolean(),
  isPaid: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function NewCoursePage() {
  const router = useRouter();
  const { accessToken, ready } = useRequireAuth(["TEACHER", "ADMIN"]);
  const [error, setError] = useState("");

  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: "QUDURAT", price: 0, isFree: true, isPaid: false },
  });

  const isFree = watch("isFree");

  const onSubmit = async (data: FormData) => {
    if (!accessToken) return;
    setError("");
    try {
      const res = await teacherApi.createCourse(accessToken, data) as { course: { id: string } };
      router.push(`/teacher/courses/${res.course.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حدث خطأ");
    }
  };

  if (!ready) return null;

  return (
    <TeacherShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">كورس جديد</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 max-w-xl space-y-4">
        <Input label="عنوان الكورس" {...register("titleAr")} />
        <div>
          <label className="mb-1.5 block text-sm font-medium">الوصف</label>
          <textarea
            className="w-full rounded-card border border-gray-200 px-4 py-2.5 focus:border-orbit-purple focus:outline-none focus:ring-2 focus:ring-orbit-purple/20"
            rows={4}
            {...register("description")}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">التصنيف</label>
          <select className="w-full rounded-card border px-4 py-2.5" {...register("category")}>
            <option value="QUDURAT">قدرات</option>
            <option value="TAHSILI">تحصيلي</option>
          </select>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("isFree")} />
          <span className="text-sm">كورس مجاني</span>
        </label>
        {!isFree && (
          <>
            <Input label="السعر (ر.س)" type="number" {...register("price", { valueAsNumber: true })} />
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("isPaid")} />
              <span className="text-sm">كورس مدفوع منفرد (يحتاج شراء)</span>
            </label>
          </>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button type="submit" disabled={isSubmitting}>إنشاء الكورس</Button>
      </form>
    </TeacherShell>
  );
}
