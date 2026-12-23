"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import useSettings from "@/hooks/useSettings";
import { recitationUrl, reciters } from "@/lib/quran/reciters";

function formatTime(time: number) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function Playback({ source }: { source: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }

    if (failed) audio.load();
    setFailed(false);
    setWaiting(true);
    try {
      await audio.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
      setWaiting(false);
    }
  }

  return (
    <>
      <audio ref={audioRef} src={source} preload="none"
        onPlay={() => setPlaying(true)}
        onPlaying={() => setWaiting(false)}
        onWaiting={() => setWaiting(true)}
        onPause={() => { setPlaying(false); setWaiting(false); }}
        onEnded={() => { setPlaying(false); setWaiting(false); }}
        onError={() => { setFailed(true); setPlaying(false); setWaiting(false); }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;
          setDuration(Number.isFinite(value) ? value : 0);
        }}
      />
      <div className="flex items-center gap-3">
        <button type="button" aria-label={playing ? "Jeda murottal" : "Putar murottal"}
          onClick={toggle}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-800 text-white hover:bg-emerald-700 dark:bg-emerald-200 dark:text-emerald-950">
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
        <input type="range" aria-label="Posisi audio" aria-valuetext={formatTime(position)}
          min={0} max={duration || 1} step={0.1} value={Math.min(position, duration)}
          disabled={!duration}
          onChange={(event) => {
            if (audioRef.current) audioRef.current.currentTime = event.currentTarget.valueAsNumber;
            setPosition(event.currentTarget.valueAsNumber);
          }}
          className="min-w-0 flex-1 accent-emerald-700" />
        <span className="shrink-0 text-xs tabular-nums">{formatTime(position)} / {formatTime(duration)}</span>
      </div>
      {waiting && <p role="status" className="text-sm">Memuat audio…</p>}
      {failed && <p role="alert" className="text-sm text-red-700 dark:text-red-300">Audio gagal dimuat. Tekan putar untuk mencoba lagi.</p>}
    </>
  );
}

export default function AudioPlayer({ surah }: { surah: number }) {
  const { setting, setSetting } = useSettings();
  const source = recitationUrl(setting.murottal.reciter, surah);
  return (
    <section aria-label="Pemutar murottal"
      className="mt-5 grid gap-3 rounded-xl border border-emerald-900/20 bg-emerald-50 p-3 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">
      <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
        Qari
        <select aria-label="Qari" value={setting.murottal.reciter}
          onChange={(event) => {
            const reciter = event.target.value;
            setSetting((previous) => ({ ...previous, murottal: { reciter } }));
          }}
          className="min-h-10 max-w-full rounded-lg border border-emerald-800/30 bg-white px-2 dark:bg-stone-900">
          {reciters.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
        </select>
      </label>
      {source && <Playback key={source} source={source} />}
    </section>
  );
}
