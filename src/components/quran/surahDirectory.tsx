"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import SurahCard from "@/components/card/surahCard";
import { surahHref } from "@/lib/quran/reading";
import { latestPosition, useReadingProgress } from "@/stores/readingProgress";
import useStoreFavoriteSurah from "@/stores/storeFavoriteSurah";
import type { SurahSummary } from "@/types/Surah";

function normalize(value: string) {
  return value.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]/gu, "");
}

export default function SurahDirectory({ surahs, favorites = false }: { surahs: SurahSummary[]; favorites?: boolean }) {
  const [query, setQuery] = useState("");
  const favoriteIds = useStoreFavoriteSurah((state) => state.ids);
  const favoritesReady = useStoreFavoriteSurah((state) => state.hydrated);
  const positions = useReadingProgress((state) => state.positions);
  const hydrateProgress = useReadingProgress((state) => state.hydrate);
  useEffect(() => hydrateProgress(), [hydrateProgress]);

  const progress = latestPosition(positions);
  const recent = progress && surahs.find((surah) => surah.nomor === progress.surah);
  const term = normalize(query);
  const visible = surahs.filter((surah) => (!favorites || favoriteIds.includes(surah.nomor)) &&
    (!term || Number(term) === surah.nomor ||
      [surah.nama_latin, surah.nama, surah.arti].some((value) => normalize(value).includes(term))));

  return (
    <section aria-labelledby="directory-heading">
      <div className="mb-6">
        <h1 id="directory-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {favorites ? "Surah favorit" : "Daftar surah"}
        </h1>
        {!favorites && <p className="mt-2 text-stone-600 dark:text-stone-300">{surahs.length} surah</p>}
      </div>
      {!favorites && recent && progress && (
        <Link href={surahHref(recent.nomor, progress.ayat)} prefetch={false} scroll={false}
          className="mb-5 flex max-w-xl items-center justify-between gap-3 rounded-xl bg-emerald-900 px-4 py-3 text-white hover:bg-emerald-800 dark:bg-emerald-200 dark:text-emerald-950">
          <span>
            <span className="block text-sm">Lanjut baca</span>
            <span className="font-semibold">{recent.nama_latin} · Ayat {progress.ayat}</span>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      )}
      <label className="mb-5 flex max-w-xl items-center gap-3 rounded-xl border border-stone-300 bg-white px-3 focus-within:ring-2 focus-within:ring-emerald-600 dark:border-stone-700 dark:bg-stone-900">
        <Search size={19} className="text-stone-500" aria-hidden="true" />
        <span className="sr-only">Cari nama, arti, atau nomor surah</span>
        <input type="search" placeholder="Cari nama, arti, atau nomor surah"
          value={query} onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 py-3 outline-none" />
      </label>
      {visible.length > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((surah) => <SurahCard key={surah.nomor} surah={surah} />)}
        </ul>
      ) : (
        <p role="status" className="py-5 text-stone-600 dark:text-stone-300">
          {favorites && !favoritesReady ? "Memuat favorit…" : term ? "Surah tidak ditemukan." : "Belum ada surah favorit."}
        </p>
      )}
    </section>
  );
}
