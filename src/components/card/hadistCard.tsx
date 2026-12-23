"use client";

import useSettings, { readingTextStyle } from "@/hooks/useSettings";

export interface Doa {
  id: number | string;
  judul: string;
  arab: string;
  latin: string;
  terjemah: string;
}

export function DoaCard({ doa }: { doa: Doa }) {
  const { setting } = useSettings();
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 dark:border-stone-800 dark:bg-stone-900">
      <h2 className="text-lg font-semibold">{doa.judul}</h2>
      <p lang="ar" dir="rtl" className="reading-text mt-4 leading-[2]"
        style={readingTextStyle(setting.arabicStyle, "arabicStyle")}>
        {doa.arab}
      </p>
      <p className="reading-text mt-4 leading-relaxed text-stone-600 dark:text-stone-300"
        style={readingTextStyle(setting.latinStyle, "latinStyle")}>
        {doa.latin}
      </p>
      <p className="reading-text mt-3 leading-relaxed"
        style={readingTextStyle(setting.latinStyle, "latinStyle")}>
        {doa.terjemah}
      </p>
    </article>
  );
}
