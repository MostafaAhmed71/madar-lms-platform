"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth";
import { studentApi } from "@/lib/api/student";
import { useState } from "react";

export function CourseEnrollButton({
  courseId,
  isFree,
  price,
}: {
  courseId: string;
  isFree: boolean;
  price: number;
}) {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!user) {
      router.push("/register");
      return;
    }
    if (isFree && accessToken) {
      setLoading(true);
      try {
        await studentApi.enrollFree(accessToken, courseId);
        router.push(`/learn/${courseId}`);
      } finally {
        setLoading(false);
      }
      return;
    }
    if (isFree) {
      router.push(`/learn/${courseId}`);
    } else {
      router.push("/pricing");
    }
  };

  return (
    <>
      <Button variant="cta" className="w-full" onClick={handleStart} disabled={loading}>
        {loading ? "جاري التسجيل..." : isFree ? "ابدأ مجاناً" : `اشترك — ${price} ر.س`}
      </Button>
      {!user && (
        <Link href="/register" className="mt-2 block">
          <Button variant="outline" className="w-full">تسجيل حساب جديد</Button>
        </Link>
      )}
    </>
  );
}
