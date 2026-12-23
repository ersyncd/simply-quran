"use client";

import Link from "next/link";
import { ArrowRight, Hash, SlidersHorizontal } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import AudioPlayer from "@/components/audio/audioPlayer";
import PrevNextSurah from "@/components/button/prevNextSurah";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
import { AyatCard } from "@/components/card/ayatCard";
import useSettings from "@/hooks/useSettings";
import { cachedBatches, loadBatch, restoreBatches, saveFirstBatch } from "@/lib/quran/ayatCache";
import { AYAT_BATCH_SIZE, batchStart, surahHref } from "@/lib/quran/reading";
import { useReadingProgress } from "@/stores/readingProgress";
import type { Ayat, SurahSummary } from "@/types/Surah";

function hashAyat(total: number) {
  const number = Number(/^#ayat-(\d+)$/.exec(window.location.hash)?.[1]);
  return number >= 1 && number <= total ? number : undefined;
}

export default function SurahReader({ surah, firstAyat }: { surah: SurahSummary; firstAyat: Ayat[] }) {
  const id = surah.nomor;
  const total = surah.jumlah_ayat;
  const { setting } = useSettings();
  const [batches, setBatches] = useState<Record<number, Ayat[]>>({ 1: firstAyat });
  const [start, setStart] = useState(1);
  const [jump, setJump] = useState<{ ayat: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [target, setTarget] = useState("");
  const [failedJump, setFailedJump] = useState<number | null>(null);
  const activeRequest = useRef<number | null>(null);
  const mounted = useRef(false);
  const initialized = useRef(false);
  const jumping = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const goToAyat = useCallback(async (ayat: number) => {
    if (jumping.current || activeRequest.current !== null) return;
    jumping.current = true;
    setFailedJump(null);
    const batch = batchStart(ayat);
    try {
      const saved = await restoreBatches(id);
      if (!mounted.current) return;
      saveFirstBatch(id, firstAyat);
      if (batch > 1 && !saved[batch]) {
        setPending(batch);
        await loadBatch(id, batch, total);
      }
      if (!mounted.current) return;

      const available: Record<number, Ayat[]> = { ...cachedBatches(id), 1: firstAyat };
      let earliest = batch;
      while (available[earliest - AYAT_BATCH_SIZE]) earliest -= AYAT_BATCH_SIZE;
      setBatches(available);
      setStart(earliest);
      setFailed(null);
      setJump({ ayat });
    } catch {
      if (mounted.current) setFailedJump(ayat);
    } finally {
      jumping.current = false;
      if (mounted.current) setPending(null);
    }
  }, [firstAyat, id, total]);

  useLayoutEffect(() => {
    if (!hashAyat(total)) window.scrollTo({ top: 0, behavior: "instant" });
  }, [id, total]);

  useEffect(() => {
    mounted.current = true;
    const explicit = hashAyat(total);

    if (!initialized.current) {
      initialized.current = true;
      if (explicit === undefined) {
        void restoreBatches(id).then(() => {
          if (!mounted.current) return;
          saveFirstBatch(id, firstAyat);
          setBatches({ ...cachedBatches(id), 1: firstAyat });
          setReady(true);
        });
      } else {
        void goToAyat(explicit).finally(() => { if (mounted.current) setReady(true); });
      }
    }

    const onHashChange = () => {
      const ayat = hashAyat(total);
      if (ayat) void goToAyat(ayat);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      mounted.current = false;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [id, total, firstAyat, goToAyat]);

  useLayoutEffect(() => {
    if (!jump) return;
    document.getElementById(`ayat-${jump.ayat}`)?.scrollIntoView({ block: "start" });
    useReadingProgress.getState().record(id, jump.ayat);
  }, [id, jump]);

  useEffect(() => {
    if (!ready || failedJump) return;
    let frame = 0;
    const record = () => {
      frame = 0;
      if (!/^\/quran\/surah\/\d+$/.test(window.location.pathname) ||
          Number(window.location.pathname.split("/").at(-1)) !== id ||
          window.scrollY === 0 || jumping.current) return;
      const rows = listRef.current?.querySelectorAll<HTMLElement>("[data-ayat]");
      if (!rows) return;
      for (const row of rows) {
        const bounds = row.getBoundingClientRect();
        if (bounds.bottom > 90 && bounds.top < window.innerHeight - 65) {
          useReadingProgress.getState().record(id, Number(row.dataset.ayat));
          break;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(record);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ready, id, failedJump]);

  const ayat: Ayat[] = [];
  let next = start;
  while (batches[next]?.length) {
    ayat.push(...batches[next]);
    next += AYAT_BATCH_SIZE;
  }

  const requestBatch = useCallback(async (at: number) => {
    if (activeRequest.current !== null || jumping.current) return;
    activeRequest.current = at;
    setPending(at);
    setFailed(null);
    try {
      const items = await loadBatch(id, at, total);
      if (!mounted.current) return;
      setBatches((previous) => ({ ...previous, [at]: items }));
      setStart((previous) => Math.min(previous, at));
    } catch {
      if (mounted.current) setFailed(at);
    } finally {
      activeRequest.current = null;
      if (mounted.current) setPending(null);
    }
  }, [id, total]);

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !ready || pending !== null || failed !== null || failedJump ||
        next > total || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void requestBatch(next);
    }, { rootMargin: "0px 0px 220px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [next, total, ready, pending, failed, failedJump, requestBatch]);

  return (
    <div className="mx-auto max-w-3xl">
      <header className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href="/quran" className="text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-300">Daftar surah</Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{surah.nama_latin}</h1>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{surah.arti} · {total} ayat</p>
          </div>
          <span lang="ar" dir="rtl" className="ml-auto pt-1 font-amiri text-2xl text-emerald-900 dark:text-emerald-200">{surah.nama}</span>
          <SaveFavoriteButton id={id} name={surah.nama_latin} />
        </div>
        <AudioPlayer surah={id} />
        <form className="mt-5 w-full sm:max-w-sm" onSubmit={(event) => {
          event.preventDefault();
          const ayat = Number(target);
          if (!Number.isInteger(ayat) || ayat < 1 || ayat > total || pending !== null) return;
          history.replaceState(null, "", surahHref(id, ayat));
          void goToAyat(ayat);
        }}>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label htmlFor="ayat-target" className="text-sm font-semibold">Ke ayat</label>
            <Link href="/quran/surah/settings"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950">
              <SlidersHorizontal size={15} aria-hidden="true" />
              Tampilan bacaan
            </Link>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 p-1.5 transition-colors focus-within:border-emerald-700 dark:border-stone-700 dark:bg-stone-950 dark:focus-within:border-emerald-400">
            <Hash size={18} aria-hidden="true" className="ml-1.5 shrink-0 text-stone-500 dark:text-stone-400" />
            <input id="ayat-target" type="number" inputMode="numeric" min={1} max={total} required value={target}
              placeholder={`1–${total}`} onChange={(event) => setTarget(event.target.value)}
              className="min-h-11 min-w-0 flex-1 bg-transparent px-1 font-medium tabular-nums placeholder:text-stone-500 focus-visible:outline-none dark:placeholder:text-stone-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
            <button type="submit" disabled={!ready || pending !== null}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-emerald-800 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-200 dark:text-emerald-950 dark:hover:bg-emerald-100">
              Lompat <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      </header>

      <section aria-label="Bacaan ayat" className="mt-4 rounded-2xl border border-stone-200 bg-white px-4 py-2 sm:px-7 dark:border-stone-800 dark:bg-stone-900">
        {failedJump !== null && (
          <p role="alert" className="my-3 text-sm text-red-700 dark:text-red-300">
            Ayat {failedJump} belum dapat dibuka.{" "}
            <button type="button" className="underline" onClick={() => void goToAyat(failedJump)}>Coba lagi</button>
          </p>
        )}
        {start > 1 && (
          <button type="button"
            disabled={pending !== null}
            onClick={() => void requestBatch(start - AYAT_BATCH_SIZE)}
            className="my-3 min-h-11 rounded-lg border border-stone-300 px-3 text-sm disabled:opacity-50 dark:border-stone-700">
            {failed === start - AYAT_BATCH_SIZE ? "Coba lagi memuat ayat sebelumnya" : "Muat ayat sebelumnya"}
          </button>
        )}
        {id !== 1 && id !== 9 && start === 1 && (
          <p lang="ar" dir="rtl" className="pt-6 text-center font-amiri text-3xl leading-relaxed">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        )}
        <div ref={listRef}>
          {ayat.map((item) => <AyatCard key={item.nomor} ayat={item} settings={setting} />)}
        </div>
        {next <= total && <div ref={sentinel} className="h-px" aria-hidden="true" />}
        {pending !== null && <p role="status" className="pb-3 text-sm text-stone-600 dark:text-stone-300">Memuat ayat…</p>}
        {failed !== null && <p role="alert" className="pb-3 text-sm text-red-700 dark:text-red-300">Ayat gagal dimuat.</p>}
        {next <= total && (
          <button type="button" disabled={!ready || pending !== null}
            onClick={() => void requestBatch(next)}
            className="mb-3 min-h-11 rounded-lg border border-stone-300 px-3 text-sm font-medium hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:hover:bg-stone-800">
            {failed === next ? "Coba lagi memuat ayat berikutnya" : "Muat ayat berikutnya"}
          </button>
        )}
      </section>
      <PrevNextSurah id={id} />
    </div>
  );
}
