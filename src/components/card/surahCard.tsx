import Link from "next/link";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
import { surahHref } from "@/lib/quran/reading";
import type { SurahSummary } from "@/types/Surah";

export default function SurahCard({ surah, children }: { surah: SurahSummary; children?: React.ReactNode }) {
  return (
    <li className="rounded-xl border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--accent)]">
      <div className="flex items-center gap-1 pr-2">
        <Link href={surahHref(surah.nomor)} prefetch={false} scroll={false}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 sm:p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent)]">
            {surah.nomor}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{surah.nama_latin}</span>
            <span className="block text-sm text-[var(--muted)]">{surah.arti} · {surah.jumlah_ayat} ayat</span>
          </span>
          <span lang="ar" dir="rtl" className="font-amiri text-xl text-[var(--accent)]">{surah.nama}</span>
        </Link>
        <SaveFavoriteButton id={surah.nomor} name={surah.nama_latin} />
      </div>
      {children}
    </li>
  );
}
