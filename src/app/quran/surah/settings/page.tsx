"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import useSettings from "@/hooks/useSettings";
import { reciters } from "@/lib/quran/reciters";

const arabicFonts = [
  { name: "Amiri Quran", value: "Amiri Quran, serif" },
  { name: "Ayat Quran", value: "Ayat Quran, serif" },
  { name: "Sans serif", value: "sans-serif" },
  { name: "Monospace", value: "monospace" },
];

const latinFonts = [
  { name: "Sans serif", value: "sans-serif" },
  { name: "Serif", value: "serif" },
  ...arabicFonts.filter(({ value }) => value !== "sans-serif"),
];

const selectClass = "min-h-11 w-full rounded-lg border border-stone-300 bg-white px-2 dark:border-stone-700 dark:bg-stone-900";

export default function SettingSurahPage() {
  const { setting, setSetting, hydrated } = useSettings();
  const { theme, setTheme } = useTheme();

  return (
    <section className="mx-auto max-w-2xl">
      <Link href="/quran" className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-300">Daftar surah</Link>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Pengaturan bacaan</h1>
      <div className="mt-6 grid gap-5">
        {(["arabicStyle", "latinStyle"] as const).map((key) => {
          const arabic = key === "arabicStyle";
          const fonts = arabic ? arabicFonts : latinFonts;
          const style = setting[key];
          return (
            <fieldset key={key} className="grid gap-4 rounded-xl border border-stone-300 p-4 dark:border-stone-700">
              <legend className="px-1 font-semibold">{arabic ? "Teks Arab" : "Terjemahan"}</legend>
              <label className="grid gap-2 text-sm">
                <span>Ukuran teks · {style.fontSize} px</span>
                <input type="range" min={12} max={56} value={style.fontSize}
                  aria-label={arabic ? "Ukuran teks Arab" : "Ukuran teks terjemahan"}
                  className="accent-emerald-700"
                  onChange={(event) => {
                    const fontSize = event.target.valueAsNumber;
                    setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontSize } }));
                  }} />
              </label>
              <label className="grid gap-2 text-sm">
                Jenis huruf
                <select value={style.fontFamily} className={selectClass}
                  aria-label={arabic ? "Jenis huruf Arab" : "Jenis huruf terjemahan"}
                  onChange={(event) => {
                    const fontFamily = event.target.value;
                    setSetting((previous) => ({ ...previous, [key]: { ...previous[key], fontFamily } }));
                  }}>
                  {!fonts.some(({ value }) => value === style.fontFamily) && <option value={style.fontFamily}>{style.fontFamily}</option>}
                  {fonts.map(({ name, value }) => <option key={value} value={value}>{name}</option>)}
                </select>
              </label>
              <p lang={arabic ? "ar" : "id"} dir={arabic ? "rtl" : "ltr"}
                style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
                className="rounded-lg bg-stone-100 p-3 leading-[1.8] dark:bg-stone-800">
                {arabic ? "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ" : "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang."}
              </p>
            </fieldset>
          );
        })}
        <label className="grid gap-2 text-sm font-medium">
          Qari
          <select aria-label="Qari" value={setting.murottal.reciter} className={selectClass}
            onChange={(event) => {
              const reciter = event.target.value;
              setSetting((previous) => ({ ...previous, murottal: { reciter } }));
            }}>
            {reciters.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Tema
          <select aria-label="Tema" value={hydrated ? theme ?? "system" : "system"} className={selectClass}
            onChange={(event) => setTheme(event.target.value)}>
            <option value="system">Ikuti sistem</option>
            <option value="light">Terang</option>
            <option value="dark">Gelap</option>
          </select>
        </label>
      </div>
    </section>
  );
}
