"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRequireAuth } from "@/lib/hooks/use-require-auth";
import { adminApi } from "@/lib/api/admin";

export default function AdminSettingsPage() {
  const { accessToken, ready } = useRequireAuth(["ADMIN"]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!ready || !accessToken) return;
    adminApi.settings(accessToken).then((d) => setSettings(d.settings));
  }, [ready, accessToken]);

  const save = async () => {
    if (!accessToken) return;
    await adminApi.updateSettings(accessToken, settings);
    setMsg("تم الحفظ");
  };

  const sendReminders = async () => {
    if (!accessToken) return;
    const r = await adminApi.trialReminders(accessToken);
    setMsg(`تم إرسال ${r.sent} تذكير`);
  };

  if (!ready) return null;

  const fields = [
    { key: "commission_rate", label: "نسبة عمولة المدرسين %" },
    { key: "referral_discount", label: "خصم الدعوة %" },
    { key: "trial_duration_days", label: "مدة التجربة (أيام)" },
    { key: "exam_pass_score", label: "نسبة الاجتياز %" },
    { key: "whatsapp_sales", label: "واتساب المبيعات" },
  ];

  return (
    <AdminShell>
      <h1 className="font-heading text-2xl font-bold text-orbit-purple">الإعدادات</h1>
      <div className="mt-6 max-w-lg space-y-4">
        {fields.map((f) => (
          <Input
            key={f.key}
            label={f.label}
            value={settings[f.key] || ""}
            onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
          />
        ))}
        {msg && <p className="text-sm text-growth-green">{msg}</p>}
        <div className="flex gap-3">
          <Button onClick={save}>حفظ</Button>
          <Button variant="outline" onClick={sendReminders}>إرسال تذكيرات التجربة</Button>
        </div>
      </div>
    </AdminShell>
  );
}
