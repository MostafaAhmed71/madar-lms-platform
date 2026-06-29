"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function AuthLayout({ children, title, subtitle }: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-stellar-gray">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-card bg-hero-gradient">
            <GraduationCap className="h-6 w-6 text-white" strokeWidth={2} />
          </div>
          <div>
            <span className="font-heading text-2xl font-bold text-orbit-purple">مدار</span>
            <span className="block text-xs text-nebula-laven">مدارك تبدأ هنا</span>
          </div>
        </Link>

        <div className="rounded-card-lg bg-white p-8 shadow-sm border border-stellar-gray">
          <h1 className="font-heading text-2xl font-bold text-space-black text-center">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-center text-sm text-gray-500">{subtitle}</p>
          )}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
