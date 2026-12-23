"use client";

import Link from "next/link";
import { ArrowDown, Hash, SlidersHorizontal } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import AudioPlayer from "@/components/audio/audioPlayer";
import PrevNextSurah from "@/components/button/prevNextSurah";
import SaveFavoriteButton from "@/components/button/saveFavoriteButton";
import { AyatCard } from "@/components/card/ayatCard";
import { BackLink, Button, LoadingStatus, Notice, TextField } from "@/components/ui/controls";
import useSettings from "@/hooks/useSettings";
import { cachedBatches, loadBatch, restoreBatches, saveFirstBatch } from "@/lib/quran/ayatCache";
import { AYAT_BATCH_SIZE, batchStart, surahHref } from "@/lib/quran/reading";
import { useReadingProgress } from "@/stores/readingProgress";
import type { Ayat, SurahSummary } from "@/types/Surah";

function hashAyat(total: number) {
  const number = Number(/^#ayat-(\d+)$/.exec(window.location.hash)?.[1]);
  return number >= 1 && number <= total ? number : undefined;
}

function ReadingSettingsLink({ surah }: { surah: number }) {
  const ayat = useReadingProgress((state) => state.positions[surah]?.ayat);
  return (
    <Link href={`/quran/surah/settings?surah=${surah}${ayat ? `&ayat=${ayat}` : ""}`}
      className="control-button control-ghost">
      <SlidersHorizontal size={16} aria-hidden="true" /> Tampilan bacaan
    </Link>
  );
}

export default function SurahReader({ surah, firstAyat }: { surah: SurahSummary; firstAyat: Ayat[] }) {
  const id = surah.nomor;
  const total = surah.jumlah_ayat;
  const { setting } = useSettings();
  const [batches, setBatches] = useState<Record<number, Ayat[]>>({ 1: firstAyat });
  const [start, setStart] = useState(1);
  const [jump, setJump] = useState<{ ayat: number; smooth: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [target, setTarget] = useState("");
  const [targetError, setTargetError] = useState(false);
  const [failedJump, setFailedJump] = useState<number | null>(null);
  const activeRequest = useRef<number | null>(null);
  const mounted = useRef(false);
  const initialized = useRef(false);
  const jumping = useRef(false);
  const scrolling = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const goToAyat = useCallback(async (ayat: number, smooth = true) => {
    if (listRef.current?.querySelector(`#ayat-${ayat}`)) {
      setFailedJump(null);
      setJump({ ayat, smooth });
      return;
    }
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
      setJump({ ayat, smooth });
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
        void goToAyat(explicit, false).finally(() => { if (mounted.current) setReady(true); });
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
    const row = document.getElementById(`ayat-${jump.ayat}`);
    if (!row) return;
    const smooth = jump.smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stopTracking = () => { scrolling.current = false; };
    scrolling.current = true;
    if (jump.smooth) row.focus({ preventScroll: true });
    row.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "instant" });
    useReadingProgress.getState().record(id, jump.ayat);
    const timer = window.setTimeout(stopTracking, smooth ? 850 : 80);
    if (smooth) document.addEventListener("scrollend", stopTracking, { once: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("scrollend", stopTracking);
      stopTracking();
    };
  }, [id, jump]);

  useEffect(() => {
    if (!ready || failedJump) return;
    let frame = 0;
    const record = () => {
      frame = 0;
      if (!/^\/quran\/surah\/\d+$/.test(window.location.pathname) ||
          Number(window.location.pathname.split("/").at(-1)) !== id ||
          window.scrollY === 0 || jumping.current || scrolling.current) return;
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

  const jumpFromReader = useCallback((number: number) => {
    history.replaceState(null, "", surahHref(id, number));
    void goToAyat(number);
  }, [goToAyat, id]);

  return (
    <div className="mx-auto max-w-4xl">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <BackLink href="/quran">Daftar surah</BackLink>
          <ReadingSettingsLink surah={id} />
        </div>
        <div className="mt-2 grid gap-4 rounded-2xl border border-[var(--edge)] bg-[var(--surface-soft)] p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p lang="ar" dir="rtl" className="w-fit font-amiri text-3xl leading-relaxed text-[var(--accent)] sm:text-4xl">{surah.nama}</p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{surah.nama_latin}</h1>
              <p className="mt-1.5 text-sm text-[var(--muted)]">{surah.arti} · <span className="capitalize">{surah.tempat_turun}</span> · {total} ayat</p>
            </div>
            <SaveFavoriteButton id={id} name={surah.nama_latin} />
          </div>
          <div className="grid items-start gap-2 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <AudioPlayer surah={id} />
            <form noValidate onSubmit={(event) => {
              event.preventDefault();
              const number = Number(target);
              if (!/^[0-9]+$/.test(target) || !Number.isInteger(number) || number < 1 || number > total) {
                setTargetError(true);
                return;
              }
              setTargetError(false);
              jumpFromReader(number);
            }}>
              <TextField type="text" inputMode="numeric" autoComplete="off" aria-label="Ke ayat"
                aria-invalid={targetError} aria-describedby={targetError ? "ayat-target-error" : undefined}
                value={target} placeholder={`Ayat 1–${total}`}
                onChange={(event) => { setTarget(event.target.value); setTargetError(false); }}
                icon={<Hash size={15} aria-hidden="true" className="shrink-0" />}
                action={<Button type="submit" variant="primary" aria-label="Lompat ke ayat"
                  title="Lompat ke ayat" disabled={!ready || pending !== null} className="!min-h-10 !shrink-0 !px-2.5">
                  <ArrowDown size={16} aria-hidden="true" />
                </Button>} />
              {targetError && <div id="ayat-target-error" className="mt-1"><Notice>Masukkan ayat 1–{total}.</Notice></div>}
            </form>
          </div>
        </div>
      </header>

      <section aria-label="Bacaan ayat" className="mt-4 rounded-2xl border border-[var(--edge)] bg-[var(--surface)] px-3 py-2 sm:px-6">
        {failedJump !== null && (
          <div className="py-2">
            <Notice>
              Ayat {failedJump} belum dapat dibuka.{" "}
              <Button variant="ghost" onClick={() => void goToAyat(failedJump)}>Coba lagi</Button>
            </Notice>
          </div>
        )}
        {start > 1 && (
          <Button disabled={pending !== null} onClick={() => void requestBatch(start - AYAT_BATCH_SIZE)} className="my-3">
            {failed === start - AYAT_BATCH_SIZE ? "Coba lagi memuat ayat sebelumnya" : "Muat ayat sebelumnya"}
          </Button>
        )}
        {id !== 1 && id !== 9 && start === 1 && (
          <p lang="ar" dir="rtl" className="border-b border-[var(--edge)] px-2 py-4 text-center font-amiri text-2xl leading-[1.9] text-[var(--accent)] sm:py-5 sm:text-3xl">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        )}
        <div ref={listRef}>
          {ayat.map((item) => <AyatCard key={item.nomor} ayat={item} settings={setting}
            active={jump?.ayat === item.nomor} onAnchor={jumpFromReader} />)}
        </div>
        {next <= total && <div ref={sentinel} className="h-px" aria-hidden="true" />}
        {pending !== null && <LoadingStatus>Memuat ayat…</LoadingStatus>}
        {failed !== null && <Notice>Ayat gagal dimuat.</Notice>}
        {next <= total && (
          <Button disabled={!ready || pending !== null} onClick={() => void requestBatch(next)} className="my-2">
            {failed === next ? "Coba lagi memuat ayat berikutnya" : "Muat ayat berikutnya"}
          </Button>
        )}
      </section>
      <PrevNextSurah id={id} />
    </div>
  );
}
