"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

export default function AdminDashboardPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!ready || !accessToken) return;
    adminApi.dashboard(accessToken).then((d) => setStats(d.stats));
  }, [ready, accessToken]);

  if (!ready) return null;

  const items = [
    { label: "المستخدمون", value: stats.users },
    { label: "الكورسات المعتمدة", value: stats.courses },
    { label: "اشتراكات نشطة", value: stats.activeSubscriptions },
    { label: "طلبات اشتراك", value: stats.pendingSubscriptionRequests },
    { label: "أرباح معلقة (ر.س)", value: stats.pendingEarnings },
  ];

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">لوحة التحكم</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.label}>
            <p className="text-2xl font-bold">{item.value ?? 0}</p>
            <p className="text-sm text-gray-500">{item.label}</p>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
