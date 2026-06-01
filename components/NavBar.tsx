"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "🏠 Home" },
  { href: "/log", label: "📖 Log" },
  { href: "/books", label: "📚 Books" },
  { href: "/goals", label: "🎯 Goals" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className="bg-white border-b-2 border-orange-200 shadow-sm sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">📚</span>
          <span className="font-extrabold text-orange-600 text-xl hidden sm:block">
            Reading Buddy
          </span>
        </Link>
        <nav className="flex gap-1 sm:gap-2">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-3 py-2 rounded-xl font-semibold text-sm sm:text-base transition-all ${
                pathname === href
                  ? "bg-orange-100 text-orange-700"
                  : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
