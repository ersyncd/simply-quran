import { memo } from "react";
import type { Settings } from "@/hooks/useSettings";
import type { Ayat } from "@/types/Surah";

export const AyatCard = memo(function AyatCard({ ayat, settings }: { ayat: Ayat; settings: Settings }) {
  return (
    <article id={`ayat-${ayat.nomor}`} data-ayat={ayat.nomor}
      className="scroll-mt-20 border-b border-stone-200 py-6 last:border-b-0 dark:border-stone-800">
      <a href={`#ayat-${ayat.nomor}`} aria-label={`Tautan ayat ${ayat.nomor}`}
        className="inline-flex min-h-10 items-center rounded-lg bg-emerald-50 px-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-200">
        Ayat {ayat.nomor}
      </a>
      <p lang="ar" dir="rtl"
        style={{ fontSize: settings.arabicStyle.fontSize, fontFamily: settings.arabicStyle.fontFamily }}
        className="mt-4 text-right leading-[2]">
        {ayat.ar}
      </p>
      <p style={{ fontSize: settings.latinStyle.fontSize, fontFamily: settings.latinStyle.fontFamily }}
        className="mt-4 leading-relaxed text-stone-700 dark:text-stone-200">
        {ayat.idn}
      </p>
    </article>
  );
});
