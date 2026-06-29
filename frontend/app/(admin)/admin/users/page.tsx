"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

interface User {
  id: string;
  name: string;
  phone: string | null;
  role: string;
  isVerified: boolean;
}

export default function AdminUsersPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<{ id: string; nameAr: string }[]>([]);

  const load = () => {
    if (!accessToken) return;
    adminApi.users(accessToken).then((d) => setUsers(d.users));
    adminApi.plans(accessToken).then((d) => setPlans(d.plans));
  };

  useEffect(() => {
    if (ready && accessToken) load();
  }, [ready, accessToken]);

  if (!ready) return null;

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">المستخدمون</h1>
      <div className="mt-6 space-y-3">
        {users.map((user) => (
          <Card key={user.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-gray-500">{user.phone} • {user.role}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                className="rounded-card border px-2 py-1 text-sm"
                value={user.role}
                onChange={(e) =>
                  accessToken &&
                  adminApi.updateUserRole(accessToken, user.id, e.target.value).then(load)
                }
              >
                <option value="STUDENT">طالب</option>
                <option value="TEACHER">مدرس</option>
                <option value="ADMIN">أدمن</option>
              </select>
              {plans[0] && user.role === "STUDENT" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    accessToken &&
                    adminApi.subscribeUser(accessToken, user.id, plans[0].id).then(load)
                  }
                >
                  تفعيل {plans[0].nameAr}
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </AdminShell>
  );
}
