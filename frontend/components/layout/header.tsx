"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth";

const navLinks = [
  { href: "/courses", label: "الكورسات" },
  { href: "/pricing", label: "الأسعار" },
  { href: "/platforms", label: "المنصات" },
];

export function Header() {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-stellar-gray">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-card bg-hero-gradient">
            <GraduationCap className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <div>
            <span className="font-heading text-xl font-bold text-orbit-purple">مدار</span>
            <span className="block text-xs text-nebula-laven">مدارك تبدأ هنا</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-space-black transition-colors hover:text-orbit-purple"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                {user.name.split(" ")[0]}
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  دخول
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="cta" size="sm">
                  ابدأ مجاناً
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
