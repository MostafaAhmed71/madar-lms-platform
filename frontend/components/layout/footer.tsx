import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-space-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-right">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-card bg-hero-gradient">
              <GraduationCap className="h-4 w-4 text-white" strokeWidth={2} />
            </div>
            <div>
              <span className="font-heading text-lg font-bold">مدار التعليمية</span>
              <p className="text-sm text-gray-400">مدارك تبدأ هنا</p>
            </div>
          </div>

          <nav className="flex flex-wrap justify-center gap-6 text-sm text-gray-300">
            <Link href="/courses" className="hover:text-solar-gold transition-colors">
              الكورسات
            </Link>
            <Link href="/pricing" className="hover:text-solar-gold transition-colors">
              الأسعار
            </Link>
            <Link href="/platforms" className="hover:text-solar-gold transition-colors">
              المنصات
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-gray-700 pt-8 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} مدار التعليمية. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
