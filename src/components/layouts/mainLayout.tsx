"use client";

import { BookOpen, Heart, House, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Beranda", Icon: House },
  { href: "/quran", label: "Al-Qur’an", Icon: BookOpen },
  { href: "/quran/favorites", label: "Favorit", Icon: Heart },
  { href: "/hadist", label: "Doa", Icon: Sparkles },
  { href: "/quran/surah/settings", label: "Pengaturan", Icon: Settings },
];

const backdropPages = ["/quran", "/quran/favorites", "/hadist"];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const background = backdropPages.includes(pathname)
    ? "page-backdrop"
    : "bg-stone-50 dark:bg-stone-950";

  return (
    <div className={`min-h-dvh text-stone-900 dark:text-stone-100 ${background}`}>
      <a href="#main-content" className="sr-only z-30 rounded bg-white p-3 text-stone-900 focus:not-sr-only focus:absolute">
        Lewati ke konten
      </a>
      <header className="layout-navigation sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="whitespace-nowrap font-semibold text-emerald-800 dark:text-emerald-300">
            Simply Quran
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 sm:flex">
            {links.slice(1).map(({ href, label }) => {
              const active = pathname === href || (href === "/quran" && /^\/quran\/surah\/\d+$/.test(pathname));
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}
                  className="rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 aria-[current=page]:bg-emerald-100 aria-[current=page]:text-emerald-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:aria-[current=page]:bg-emerald-950 dark:aria-[current=page]:text-emerald-200">
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-7 pb-28 focus:outline-none sm:px-6 sm:pb-16">
        {children}
      </main>
      <nav aria-label="Navigasi utama" className="layout-navigation fixed inset-x-0 bottom-0 z-20 flex justify-around border-t px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:hidden">
        {links.map(({ href, label, Icon }) => {
          const active = pathname === href || (href === "/quran" && /^\/quran\/surah\/\d+$/.test(pathname));
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className="flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[0.68rem] text-stone-700 aria-[current=page]:bg-emerald-100 aria-[current=page]:text-emerald-900 dark:text-stone-200 dark:aria-[current=page]:bg-emerald-950 dark:aria-[current=page]:text-emerald-200">
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
