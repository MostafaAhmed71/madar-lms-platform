"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

export default function AdminPlatformsPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [platforms, setPlatforms] = useState<{ id: string; titleAr: string; isActive: boolean }[]>([]);
  const [requests, setRequests] = useState<{
    id: string;
    name: string;
    phone: string;
    status: string;
    platform: { titleAr: string };
  }[]>([]);

  const load = () => {
    if (!accessToken) return;
    adminApi.platforms(accessToken).then((d) => setPlatforms(d.platforms));
    adminApi.platformRequests(accessToken).then((d) => setRequests(d.requests));
  };

  useEffect(() => {
    if (ready && accessToken) load();
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">المنصات للبيع</h1>

      <div className="mt-6 space-y-3">
        {platforms.map((p) => (
          <Card key={p.id}>
            <p className="font-medium">{p.titleAr}</p>
            <p className="text-xs text-gray-500">{p.isActive ? "نشطة" : "معطلة"}</p>
          </Card>
        ))}
      </div>

      <h2 className="mt-8 font-bold">طلبات المنصات</h2>
      <div className="mt-4 space-y-3">
        {requests.map((req) => (
          <Card key={req.id} className="flex justify-between gap-4">
            <div>
              <p className="font-medium">{req.name} — {req.platform.titleAr}</p>
              <p className="text-sm text-gray-500">{req.phone}</p>
            </div>
            <select
              className="rounded-card border px-2 py-1 text-sm"
              value={req.status}
              onChange={(e) =>
                accessToken &&
                adminApi.updateRequestStatus(accessToken, req.id, e.target.value).then(load)
              }
            >
              <option value="NEW">جديد</option>
              <option value="CONTACTED">تم التواصل</option>
              <option value="CLOSED">مغلق</option>
            </select>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
