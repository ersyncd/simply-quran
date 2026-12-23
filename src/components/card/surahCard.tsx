import Link from "next/link";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
import { surahHref } from "@/lib/quran/reading";
import type { SurahSummary } from "@/types/Surah";

export default function SurahCard({ surah }: { surah: SurahSummary }) {
  return (
    <li className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white pr-2 hover:border-emerald-500 dark:border-stone-800 dark:bg-stone-900">
      <Link href={surahHref(surah.nomor)} prefetch={false} scroll={false}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 sm:p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-sm font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {surah.nomor}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{surah.nama_latin}</span>
          <span className="block text-sm text-stone-600 dark:text-stone-300">{surah.arti} · {surah.jumlah_ayat} ayat</span>
        </span>
        <span lang="ar" dir="rtl" className="font-amiri text-xl text-emerald-900 dark:text-emerald-200">{surah.nama}</span>
      </Link>
      <SaveFavoriteButton id={surah.nomor} name={surah.nama_latin} />
    </li>
  );
}
