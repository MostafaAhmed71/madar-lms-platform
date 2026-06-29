"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, BookOpen, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store/auth";

const links = [
  { href: "/teacher/dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/teacher/courses", label: "كورساتي", icon: BookOpen },
  { href: "/teacher/students", label: "الطلاب", icon: Users },
  { href: "/teacher/earnings", label: "الأرباح", icon: Wallet },
];

export function TeacherShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="min-h-screen bg-stellar-gray">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/teacher/dashboard" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-card bg-hero-gradient">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-heading font-bold text-orbit-purple">لوحة المدرس</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-gray-500 hover:text-orbit-purple">الموقع</Link>
            <button onClick={() => logout()} className="text-gray-500 hover:text-red-500">
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8">
        <aside className="hidden w-56 shrink-0 md:block">
          <nav className="space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-card px-4 py-2.5 text-sm font-medium transition-colors",
                  pathname.startsWith(link.href)
                    ? "bg-orbit-purple text-white"
                    : "text-gray-600 hover:bg-white"
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
