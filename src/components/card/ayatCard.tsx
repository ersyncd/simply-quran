import { memo } from "react";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
import type { Settings } from "@/hooks/useSettings";
import type { Ayat } from "@/types/Surah";

export const AyatCard = memo(function AyatCard({ ayat, settings, active, onAnchor }: {
  ayat: Ayat; settings: Settings; active: boolean; onAnchor: (ayat: number) => void;
}) {
  const transliteration = ayat.tr.replace(/<br\s*\/?>|<p>/gi, " ").replace(/<\/?(?:strong|u|p)>/gi, "").trim();
  return (
    <article id={`ayat-${ayat.nomor}`} data-ayat={ayat.nomor} data-active={active} tabIndex={-1}
      className="verse grid scroll-mt-20 grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 border-b border-[var(--edge)] px-1 py-4 last:border-b-0 sm:gap-x-5 sm:px-3 sm:py-6">
      <div className="flex flex-col items-center gap-1.5">
        <a href={`#ayat-${ayat.nomor}`} aria-label={`Tautan ayat ${ayat.nomor}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            onAnchor(ayat.nomor);
          }}
          className="control-button control-icon bg-[var(--accent-soft)] tabular-nums">
          {ayat.nomor}
        </a>
        <SaveFavoriteButton id={ayat.surah} name={`Ayat ${ayat.nomor}`} ayat={ayat} />
      </div>
      <div className="min-w-0">
        <p lang="ar" dir="rtl"
          style={{ fontSize: settings.arabicStyle.fontSize, fontFamily: settings.arabicStyle.fontFamily }}
          className="text-right leading-[2.15]">
          {ayat.ar}
        </p>
        {transliteration && <p className="mt-3 text-sm leading-relaxed text-[var(--accent)]">{transliteration}</p>}
        <p style={{ fontSize: settings.latinStyle.fontSize, fontFamily: settings.latinStyle.fontFamily }}
          className="mt-1.5 leading-[1.75] text-[var(--muted)]">
          {ayat.idn}
        </p>
      </div>
    </article>
  );
});
