"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useId, useSyncExternalStore } from "react";
import { ModeToggle } from "@/components/button/themeModeToggle";
import { BackLink, Button, Slider } from "@/components/ui/controls";
import { Select } from "@/components/ui/select";
import useSettings, { readingFontSizes, readingTextStyle } from "@/hooks/useSettings";
import { reciters } from "@/lib/quran/reciters";
import { surahHref } from "@/lib/quran/reading";

const arabicFonts = [
  { label: "Amiri Quran", value: "Amiri Quran, serif" },
  { label: "Ayat Quran", value: "Ayat Quran, serif" },
  { label: "Sans serif", value: "sans-serif" },
  { label: "Monospace", value: "monospace" },
];

const latinFonts = [...arabicFonts, { label: "Serif", value: "serif" }];

const desktopQuery = "(min-width: 48rem)";

function subscribeToReadingViewport(onChange: () => void) {
  const viewport = window.matchMedia(desktopQuery);
  viewport.addEventListener("change", onChange);
  return () => viewport.removeEventListener("change", onChange);
}

function isDesktopViewport() {
  return window.matchMedia(desktopQuery).matches;
}

function serverViewport() {
  return false;
}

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
  const desktop = useSyncExternalStore(subscribeToReadingViewport, isDesktopViewport, serverViewport);

  return (
    <section className="mx-auto max-w-2xl">
      <Suspense fallback={<BackLink href="/quran">Daftar surah</BackLink>}><SettingsBackLink /></Suspense>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Pengaturan bacaan</h1>
      <div className="mt-6 grid gap-5">
        {(["arabicStyle", "latinStyle"] as const).map((key) => {
          const arabic = key === "arabicStyle";
          const fonts = arabic ? arabicFonts : latinFonts;
          const style = setting[key];
          const automaticSize = style.fontSize === null;
          const fontSize = style.fontSize ?? readingFontSizes[key][desktop ? "desktop" : "mobile"];
          const options = fonts.some(({ value }) => value === style.fontFamily)
            ? fonts : [...fonts, { label: style.fontFamily, value: style.fontFamily }];
          return (
            <fieldset key={key} className="grid gap-4 rounded-xl border border-[var(--edge)] bg-[var(--surface)] p-4">
              <legend className="px-1 font-semibold">{arabic ? "Teks Arab" : "Terjemahan"}</legend>
              <div className="grid">
                <div className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="text-sm">Ukuran teks · {fontSize} px{automaticSize && " (otomatis)"}</span>
                  {!automaticSize && (
                    <Button variant="ghost" aria-label={arabic ? "Pakai ukuran bawaan teks Arab" : "Pakai ukuran bawaan terjemahan"}
                      onClick={() => setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontSize: null } }))}>
                      Pakai ukuran bawaan
                    </Button>
                  )}
                </div>
                <Slider min={12} max={56} value={fontSize}
                  aria-label={arabic ? "Ukuran teks Arab" : "Ukuran teks terjemahan"}
                  onChange={(size) => setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontSize: size } }))} />
              </div>
              <div className="grid gap-2 text-sm">
                <span>Jenis huruf</span>
                <Select value={style.fontFamily} options={options} label={arabic ? "Jenis huruf Arab" : "Jenis huruf terjemahan"}
                  onChange={(fontFamily) => setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontFamily } }))} />
              </div>
              <p lang={arabic ? "ar" : "id"} dir={arabic ? "rtl" : "ltr"}
                style={readingTextStyle(style, key)}
                className="reading-text rounded-lg bg-[var(--surface-soft)] p-3 leading-[1.8]">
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
