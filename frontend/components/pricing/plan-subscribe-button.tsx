"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth";
import { subscriptionApi } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_SALES || "966500000000";

export function PlanSubscribeButton({
  planId,
  planName,
  price,
}: {
  planId: string;
  planName: string;
  price: number;
}) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleRequest = async () => {
    if (!user || !accessToken) {
      window.location.href = "/register";
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      await subscriptionApi.request(accessToken, planId);
      setMsg("تم إرسال طلبك — سنتواصل معك قريباً");
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  };

  const whatsappLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `مرحباً، أريد الاشتراك في باقة ${planName} (${price} ر.س)`
  )}`;

  return (
    <div className="mt-8 space-y-2">
      <Button variant="cta" className="w-full" onClick={handleRequest} disabled={loading}>
        {loading ? "جاري الإرسال..." : "اطلب الاشتراك"}
      </Button>
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block">
        <Button variant="outline" className="w-full">تواصل عبر واتساب</Button>
      </a>
      {msg && <p className="text-center text-sm text-orbit-purple">{msg}</p>}
    </div>
  );
}
