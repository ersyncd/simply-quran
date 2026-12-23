"use client";

import useSettings from "@/hooks/useSettings";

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
      <p lang="ar" dir="rtl" className="mt-4 leading-[2]"
        style={{ fontSize: setting.arabicStyle.fontSize, fontFamily: setting.arabicStyle.fontFamily }}>
        {doa.arab}
      </p>
      <p className="mt-4 leading-relaxed text-stone-600 dark:text-stone-300"
        style={{ fontSize: setting.latinStyle.fontSize, fontFamily: setting.latinStyle.fontFamily }}>
        {doa.latin}
      </p>
      <p className="mt-3 leading-relaxed"
        style={{ fontSize: setting.latinStyle.fontSize, fontFamily: setting.latinStyle.fontFamily }}>
        {doa.terjemah}
      </p>
    </article>
  );
}
