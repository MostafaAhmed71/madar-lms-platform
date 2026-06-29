"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";

export function useRequireAuth(roles?: string[]) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function check() {
      if (!accessToken) {
        const ok = await refreshSession();
        if (!ok) {
          router.replace("/login");
          return;
        }
      }
      setReady(true);
    }
    check();
  }, [accessToken, refreshSession, router]);

  useEffect(() => {
    if (!ready || !user) return;
    if (roles && !roles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [ready, user, roles, router]);

  return { user, accessToken, ready: ready && !!user && !!accessToken };
}
