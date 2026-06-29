import { apiWithAuth } from "./client";

export const studentApi = {
  dashboard: (token: string) => apiWithAuth("/api/student/dashboard", token),

  courses: (token: string) =>
    apiWithAuth<{ courses: { id: string; titleAr: string; category: string; progress: number; isCompleted: boolean; _count?: { lessons: number }; teacher?: { name: string } }[] }>(
      "/api/student/courses",
      token
    ),

  getCourse: (token: string, courseId: string) =>
    apiWithAuth<{
      course: { titleAr: string; description: string };
      lessons: { id: string; titleAr: string; order: number; completed: boolean; hasAccess: boolean; accessReason: string | null }[];
      exams: { id: string; titleAr: string; order: number }[];
      progress: number;
    }>(`/api/student/courses/${courseId}`, token),

  getLesson: (token: string, lessonId: string) =>
    apiWithAuth<{
      lesson: { id: string; titleAr: string; type: string; videoUrl: string | null; pdfUrl: string | null; courseTitle: string; completed: boolean };
      navigation: { id: string; titleAr: string; order: number }[];
    }>(`/api/student/lessons/${lessonId}`, token),

  completeLesson: (token: string, lessonId: string) =>
    apiWithAuth(`/api/student/lessons/${lessonId}/complete`, token, { method: "POST" }),

  enrollFree: (token: string, courseId: string) =>
    apiWithAuth(`/api/student/courses/${courseId}/enroll`, token, { method: "POST" }),

  certificates: (token: string) =>
    apiWithAuth<{ certificates: { id: string; issuedAt: string; course: { titleAr: string; category: string } }[] }>(
      "/api/student/certificates",
      token
    ),

  referral: (token: string) =>
    apiWithAuth<{ referralCode: string; referrals: unknown[] }>("/api/student/referral", token),
};

export function mediaUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  return `${API_URL}${path}`;
}
