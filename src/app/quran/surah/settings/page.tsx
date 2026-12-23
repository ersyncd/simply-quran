"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useId } from "react";
import { ModeToggle } from "@/components/button/themeModeToggle";
import { BackLink, Slider } from "@/components/ui/controls";
import { Select } from "@/components/ui/select";
import useSettings from "@/hooks/useSettings";
import { reciters } from "@/lib/quran/reciters";
import { surahHref } from "@/lib/quran/reading";

const arabicFonts = [
  { label: "Amiri Quran", value: "Amiri Quran, serif" },
  { label: "Ayat Quran", value: "Ayat Quran, serif" },
  { label: "Sans serif", value: "sans-serif" },
  { label: "Monospace", value: "monospace" },
];

const latinFonts = [...arabicFonts, { label: "Serif", value: "serif" }];

function SettingsBackLink() {
  const params = useSearchParams();
  const id = Number(params.get("surah"));
  const ayat = Number(params.get("ayat"));
  return Number.isInteger(id) && id >= 1 && id <= 114
    ? <BackLink href={surahHref(id, Number.isInteger(ayat) && ayat > 0 && ayat <= 286 ? ayat : undefined)}>Kembali ke bacaan</BackLink>
    : <BackLink href="/quran">Daftar surah</BackLink>;
}

export default function SettingSurahPage() {
  const { setting, setSetting } = useSettings();
  const labelId = useId();

  return (
    <section className="mx-auto max-w-2xl">
      <Suspense fallback={<BackLink href="/quran">Daftar surah</BackLink>}><SettingsBackLink /></Suspense>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Pengaturan bacaan</h1>
      <div className="mt-6 grid gap-5">
        {(["arabicStyle", "latinStyle"] as const).map((key) => {
          const arabic = key === "arabicStyle";
          const fonts = arabic ? arabicFonts : latinFonts;
          const style = setting[key];
          const options = fonts.some(({ value }) => value === style.fontFamily)
            ? fonts : [...fonts, { label: style.fontFamily, value: style.fontFamily }];
          return (
            <fieldset key={key} className="grid gap-4 rounded-xl border border-[var(--edge)] bg-[var(--surface)] p-4">
              <legend className="px-1 font-semibold">{arabic ? "Teks Arab" : "Terjemahan"}</legend>
              <label className="grid text-sm">
                <span>Ukuran teks · {style.fontSize} px</span>
                <Slider min={12} max={56} value={style.fontSize}
                  aria-label={arabic ? "Ukuran teks Arab" : "Ukuran teks terjemahan"}
                  onChange={(fontSize) => setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontSize } }))} />
              </label>
              <div className="grid gap-2 text-sm">
                <span>Jenis huruf</span>
                <Select value={style.fontFamily} options={options} label={arabic ? "Jenis huruf Arab" : "Jenis huruf terjemahan"}
                  onChange={(fontFamily) => setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontFamily } }))} />
              </div>
              <p lang={arabic ? "ar" : "id"} dir={arabic ? "rtl" : "ltr"}
                style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
                className="rounded-lg bg-[var(--surface-soft)] p-3 leading-[1.8]">
                {arabic ? "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ" : "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang."}
              </p>
            </fieldset>
          );
        })}
        <div className="grid gap-2 text-sm font-medium">
          <span>Qari</span>
          <Select label="Qari" value={setting.murottal.reciter}
            options={reciters.map(({ code, name }) => ({ value: code, label: name }))}
            onChange={(reciter) => setSetting((previous) => ({ ...previous, murottal: { reciter } }))} />
        </div>
        <div className="grid gap-2 text-sm font-medium" aria-labelledby={labelId}>
          <span id={labelId}>Tema</span>
          <ModeToggle />
        </div>
      </div>
    </section>
  );
}
