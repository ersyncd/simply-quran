"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { BackLink, Button, LoadingStatus, TextField } from "@/components/ui/controls";
import { Disclosure } from "@/components/ui/disclosure";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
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
  const search = useRef<HTMLInputElement>(null);
  const favoriteIds = useStoreFavoriteSurah((state) => state.ids);
  const verses = useStoreFavoriteSurah((state) => state.verses);
  const favoritesReady = useStoreFavoriteSurah((state) => state.hydrated);
  const positions = useReadingProgress((state) => state.positions);
  const hydrateProgress = useReadingProgress((state) => state.hydrate);
  useEffect(() => hydrateProgress(), [hydrateProgress]);

  const progress = latestPosition(positions);
  const recent = progress && surahs.find((surah) => surah.nomor === progress.surah);
  const term = normalize(query);
  const visible = surahs.filter((surah) => (!favorites || favoriteIds.includes(surah.nomor) || verses[surah.nomor]?.length) &&
    (!term || Number(term) === surah.nomor ||
      [surah.nama_latin, surah.nama, surah.arti].some((value) => normalize(value).includes(term))));

  return (
    <section aria-labelledby="directory-heading">
      {favorites && <BackLink href="/quran">Daftar surah</BackLink>}
      <div className={favorites ? "mt-2 mb-6" : "mb-6"}>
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
      <TextField ref={search} type="search" aria-label="Cari nama, arti, atau nomor surah" placeholder="Cari nama, arti, atau nomor surah"
        className="mb-5 max-w-xl" value={query} onChange={(event) => setQuery(event.target.value)}
        icon={<Search size={19} className="shrink-0" aria-hidden="true" />}
        action={query && <Button variant="icon" aria-label="Hapus pencarian" onClick={() => { setQuery(""); search.current?.focus(); }}><X size={17} aria-hidden="true" /></Button>} />
      {visible.length > 0 ? (
        <ul className={favorites ? "grid max-w-3xl gap-3" : "grid gap-3 md:grid-cols-2 xl:grid-cols-3"}>
          {visible.map((surah) => {
            const entries = verses[surah.nomor] ?? [];
            return (
              <SurahCard key={surah.nomor} surah={surah}>
                {favorites && (
                  <Disclosure label={`Ayat favorit${entries.length ? ` · ${entries.length}` : ""}`}
                    className="mx-3 mb-2 border-t border-[var(--edge)]">
                    {entries.length ? (
                      <ul className="divide-y divide-[var(--edge)] px-2 pb-2">
                        {entries.map((ayat) => (
                          <li key={ayat.nomor} className="flex items-start gap-2 py-2">
                            <Link href={surahHref(surah.nomor, ayat.nomor)} prefetch={false} scroll={false}
                              className="min-w-0 flex-1 rounded-lg px-2 py-2 hover:bg-[var(--accent-soft)]">
                              <span className="text-sm font-semibold text-[var(--accent)]">Ayat {ayat.nomor}</span>
                              <p lang="ar" dir="rtl" className="mt-1 font-amiri text-2xl leading-loose">{ayat.ar}</p>
                              <p className="mt-1 text-sm text-[var(--muted)]">{ayat.idn}</p>
                            </Link>
                            <SaveFavoriteButton id={surah.nomor} name={`Ayat ${ayat.nomor}`} ayat={ayat} />
                          </li>
                        ))}
                      </ul>
                    ) : <p className="px-3 pb-3 text-sm text-[var(--muted)]">Belum ada ayat favorit di surah ini.</p>}
                  </Disclosure>
                )}
              </SurahCard>
            );
          })}
        </ul>
      ) : favorites && !favoritesReady ? <LoadingStatus>Memuat favorit…</LoadingStatus> : (
        <p role="status" className="py-5 text-stone-600 dark:text-stone-300">
          {term ? "Surah tidak ditemukan." : "Belum ada surah favorit."}
        </p>
      )}
    </section>
  );
}
