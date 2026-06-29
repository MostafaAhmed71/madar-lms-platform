"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

export default function AdminPaymentsPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [subRequests, setSubRequests] = useState<{
    id: string;
    user: { name: string; phone: string | null };
    plan: { nameAr: string; price: number };
  }[]>([]);
  const [subscriptions, setSubscriptions] = useState<unknown[]>([]);

  const load = () => {
    if (!accessToken) return;
    adminApi.payments(accessToken).then((d) => {
      setSubRequests(d.subscriptionRequests);
      setSubscriptions(d.subscriptions);
    });
  };

  useEffect(() => {
    if (ready && accessToken) load();
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">الاشتراكات والمدفوعات</h1>
      <p className="mt-2 text-sm text-gray-500">التفعيل يدوي — بدون بوابة دفع</p>

      <h2 className="mt-8 font-bold">طلبات اشتراك معلقة</h2>
      <div className="mt-4 space-y-3">
        {subRequests.length === 0 ? (
          <Card className="text-center text-gray-500">لا توجد طلبات</Card>
        ) : (
          subRequests.map((req) => (
            <Card key={req.id} className="flex justify-between gap-4">
              <div>
                <p className="font-medium">{req.user.name}</p>
                <p className="text-sm text-gray-500">{req.plan.nameAr} — {req.plan.price} ر.س</p>
                <p className="text-xs text-gray-400">{req.user.phone}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => accessToken && adminApi.approveSubRequest(accessToken, req.id).then(load)}>
                  موافقة
                </Button>
                <Button size="sm" variant="outline" onClick={() => accessToken && adminApi.rejectSubRequest(accessToken, req.id).then(load)}>
                  رفض
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <h2 className="mt-8 font-bold">اشتراكات نشطة ({subscriptions.length})</h2>
    </AdminShell>
  );
}
