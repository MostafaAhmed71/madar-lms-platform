import { apiWithAuth } from "./client";

export const adminApi = {
  dashboard: (token: string) =>
    apiWithAuth<{ stats: Record<string, number> }>("/api/admin/dashboard", token),
  reports: (token: string) =>
    apiWithAuth<{
      newUsers: number;
      newEnrollments: number;
      examAttempts: number;
      topCourses: { titleAr: string; _count: { enrollments: number } }[];
    }>("/api/admin/reports", token),
  users: (token: string) =>
    apiWithAuth<{ users: { id: string; name: string; phone: string | null; role: string; isVerified: boolean }[] }>(
      "/api/admin/users",
      token
    ),
  updateUserRole: (token: string, id: string, role: string) =>
    apiWithAuth(`/api/admin/users/${id}/role`, token, { method: "PUT", body: JSON.stringify({ role }) }),
  subscribeUser: (token: string, id: string, planId: string) =>
    apiWithAuth(`/api/admin/users/${id}/subscribe`, token, { method: "POST", body: JSON.stringify({ planId }) }),
  courses: (token: string) =>
    apiWithAuth<{ courses: { id: string; titleAr: string; isApproved: boolean; isPublished: boolean; teacher: { name: string } }[] }>(
      "/api/admin/courses",
      token
    ),
  approveCourse: (token: string, id: string) =>
    apiWithAuth(`/api/admin/courses/${id}/approve`, token, { method: "PUT" }),
  rejectCourse: (token: string, id: string) =>
    apiWithAuth(`/api/admin/courses/${id}/reject`, token, { method: "PUT" }),
  plans: (token: string) =>
    apiWithAuth<{ plans: { id: string; nameAr: string }[] }>("/api/admin/plans", token),
  payments: (token: string) =>
    apiWithAuth<{
      subscriptionRequests: { id: string; user: { name: string; phone: string | null }; plan: { nameAr: string; price: number } }[];
      subscriptions: unknown[];
    }>("/api/admin/payments", token),
  approveSubRequest: (token: string, id: string) =>
    apiWithAuth(`/api/admin/subscription-requests/${id}/approve`, token, { method: "PUT" }),
  rejectSubRequest: (token: string, id: string) =>
    apiWithAuth(`/api/admin/subscription-requests/${id}/reject`, token, { method: "PUT" }),
  markEarningPaid: (token: string, id: string) =>
    apiWithAuth(`/api/admin/earnings/${id}/mark-paid`, token, { method: "PUT" }),
  platforms: (token: string) =>
    apiWithAuth<{ platforms: { id: string; titleAr: string; isActive: boolean }[] }>("/api/admin/platforms", token),
  platformRequests: (token: string) =>
    apiWithAuth<{
      requests: { id: string; name: string; phone: string; status: string; platform: { titleAr: string } }[];
    }>("/api/admin/requests", token),
  updateRequestStatus: (token: string, id: string, status: string) =>
    apiWithAuth(`/api/admin/requests/${id}/status`, token, { method: "PUT", body: JSON.stringify({ status }) }),
  settings: (token: string) =>
    apiWithAuth<{ settings: Record<string, string> }>("/api/admin/settings", token),
  updateSettings: (token: string, settings: Record<string, string>) =>
    apiWithAuth("/api/admin/settings", token, { method: "PUT", body: JSON.stringify(settings) }),
  trialReminders: (token: string) =>
    apiWithAuth<{ sent: number; message: string }>("/api/admin/trial-reminders", token, { method: "POST" }),
};

export const subscriptionApi = {
  me: (token: string) =>
    apiWithAuth<{
      subscription: { plan: { nameAr: string }; endDate: string } | null;
      pendingRequest: { plan: { nameAr: string } } | null;
      trial: { isTrial: boolean; trialEndsAt: string | null };
    }>("/api/subscriptions/me", token),
  request: (token: string, planId: string, notes?: string) =>
    apiWithAuth("/api/subscriptions/request", token, {
      method: "POST",
      body: JSON.stringify({ planId, notes }),
    }),
};

export const platformsApi = {
  list: () => fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/platforms`).then((r) => r.json()),
  get: (id: string) =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/platforms/${id}`).then((r) => r.json()),
  request: (id: string, data: Record<string, unknown>, token?: string) =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/platforms/${id}/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    }).then(async (r) => {
      const body = await r.json();
      if (!r.ok) throw new Error(body.error);
      return body;
    }),
};
