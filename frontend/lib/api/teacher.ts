import { apiWithAuth } from "./client";

export interface TeacherCourse {
  id: string;
  titleAr: string;
  description: string;
  price: number;
  isFree: boolean;
  isPaid: boolean;
  category: string;
  isPublished: boolean;
  isApproved: boolean;
  _count: { lessons: number; questions: number; exams: number; enrollments: number };
}

export const teacherApi = {
  dashboard: (token: string) =>
    apiWithAuth<{ stats: { courses: number; totalEarnings: number; students: number } }>(
      "/api/teacher/dashboard",
      token
    ),

  courses: (token: string) =>
    apiWithAuth<{ courses: TeacherCourse[] }>("/api/teacher/courses", token),

  getCourse: (token: string, id: string) =>
    apiWithAuth<{ course: TeacherCourse & { lessons: unknown[]; questions: unknown[]; exams: unknown[] } }>(
      `/api/teacher/courses/${id}`,
      token
    ),

  createCourse: (token: string, data: Record<string, unknown>) =>
    apiWithAuth("/api/teacher/courses", token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateCourse: (token: string, id: string, data: Record<string, unknown>) =>
    apiWithAuth(`/api/teacher/courses/${id}`, token, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteCourse: (token: string, id: string) =>
    apiWithAuth(`/api/teacher/courses/${id}`, token, { method: "DELETE" }),

  createLesson: (token: string, courseId: string, data: Record<string, unknown>) =>
    apiWithAuth(`/api/teacher/courses/${courseId}/lessons`, token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateLesson: (token: string, id: string, data: Record<string, unknown>) =>
    apiWithAuth(`/api/teacher/lessons/${id}`, token, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteLesson: (token: string, id: string) =>
    apiWithAuth(`/api/teacher/lessons/${id}`, token, { method: "DELETE" }),

  createQuestion: (token: string, courseId: string, data: Record<string, unknown>) =>
    apiWithAuth(`/api/teacher/courses/${courseId}/questions`, token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  deleteQuestion: (token: string, id: string) =>
    apiWithAuth(`/api/teacher/questions/${id}`, token, { method: "DELETE" }),

  createExam: (token: string, courseId: string, data: Record<string, unknown>) =>
    apiWithAuth(`/api/teacher/courses/${courseId}/exams`, token, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  uploadFile: async (token: string, file: File, type: "video" | "pdf") => {
    const form = new FormData();
    form.append("file", file);
    form.append("type", type);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const res = await fetch(`${API_URL}/api/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "فشل الرفع");
    return data as { url: string };
  },
};
