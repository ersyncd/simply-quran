import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { surahHref } from "@/lib/quran/reading";

export default function PrevNextSurah({ id }: { id: number }) {
  const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone-300 px-3 text-sm font-medium hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800";
  return (
    <nav aria-label="Navigasi antarsurah" className="mt-6 flex flex-wrap justify-between gap-2">
      {id > 1 && (
        <Link href={surahHref(id - 1)} scroll={false} prefetch={false} className={linkClass}>
          <ArrowLeft size={15} aria-hidden="true" /> Surah sebelumnya
        </Link>
      )}
      {id < 114 && (
        <Link href={surahHref(id + 1)} scroll={false} prefetch={false} className={`ml-auto ${linkClass}`}>
          Surah berikutnya <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
