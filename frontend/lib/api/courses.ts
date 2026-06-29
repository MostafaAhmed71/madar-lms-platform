import { api } from "./client";

export interface CourseListItem {
  id: string;
  titleAr: string;
  description: string;
  price: number;
  isFree: boolean;
  isPaid: boolean;
  thumbnail: string | null;
  category: "QUDURAT" | "TAHSILI";
  teacher: { name: string };
  _count: { lessons: number; enrollments: number };
}

export interface CourseDetail extends Omit<CourseListItem, "_count"> {
  teacher: { id: string; name: string; avatar: string | null };
  lessons: { id: string; titleAr: string; type: string; duration: number | null; order: number }[];
  exams: { id: string; titleAr: string; duration: number; order: number }[];
  _count: { enrollments: number };
}

export const coursesApi = {
  list: () => api<{ courses: CourseListItem[] }>("/api/courses"),
  get: (id: string) => api<{ course: CourseDetail }>(`/api/courses/${id}`),
};

export interface Plan {
  id: string;
  nameAr: string;
  price: number;
  duration: number;
  courseLimit: number;
}

export const plansApi = {
  list: () => api<{ plans: Plan[] }>("/api/plans"),
};
