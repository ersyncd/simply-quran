"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, SlidersHorizontal } from "lucide-react";
import { Button, LoadingStatus, Notice, Slider } from "@/components/ui/controls";
import { Disclosure } from "@/components/ui/disclosure";
import { Select } from "@/components/ui/select";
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
      <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 sm:gap-3">
        <Button variant="primary" aria-label={playing ? "Jeda murottal" : "Putar murottal"}
          onClick={toggle} className="!w-11 !shrink-0 !rounded-full !p-0">
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </Button>
        <Slider aria-label="Posisi audio" aria-valuetext={formatTime(position)}
          min={0} max={duration || 1} step={0.1} value={Math.min(position, duration)}
          disabled={!duration}
          onChange={(value) => {
            if (audioRef.current) audioRef.current.currentTime = value;
            setPosition(value);
          }}
          className="min-w-0 flex-1" />
        <span className="shrink-0 text-xs tabular-nums">{formatTime(position)} / {formatTime(duration)}</span>
      </div>
      {waiting && <LoadingStatus>Memuat audio…</LoadingStatus>}
      {failed && <Notice>Audio gagal dimuat. Tekan putar untuk mencoba lagi.</Notice>}
    </>
  );
}

export default function AudioPlayer({ surah }: { surah: number }) {
  const { setting, setSetting } = useSettings();
  const source = recitationUrl(setting.murottal.reciter, surah);
  return (
    <section aria-label="Pemutar murottal" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1 rounded-xl border border-[var(--edge)] bg-[var(--surface)] p-1.5 sm:gap-x-3">
      {source && <Playback key={source} source={source} />}
      <Disclosure label={<><SlidersHorizontal size={15} aria-hidden="true" className="hidden sm:block" /> Qari</>} className="audio-disclosure">
        <Select label="Qari" value={setting.murottal.reciter}
          options={reciters.map(({ code, name }) => ({ value: code, label: name }))}
          onChange={(reciter) => setSetting((previous) => ({ ...previous, murottal: { reciter } }))} />
      </Disclosure>
    </section>
  );
}
