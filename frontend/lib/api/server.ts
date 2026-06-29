import type { CourseDetail, CourseListItem, Plan } from "./courses";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function getCourses(): Promise<CourseListItem[]> {
  try {
    const res = await fetch(`${API_URL}/api/courses`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.courses ?? [];
  } catch {
    return [];
  }
}

export async function getCourse(id: string): Promise<CourseDetail | null> {
  try {
    const res = await fetch(`${API_URL}/api/courses/${id}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.course ?? null;
  } catch {
    return null;
  }
}

export async function getPlans(): Promise<Plan[]> {
  try {
    const res = await fetch(`${API_URL}/api/plans`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.plans ?? [];
  } catch {
    return [];
  }
}
