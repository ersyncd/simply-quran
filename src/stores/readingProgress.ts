"use client";

import { create } from "zustand";
import { READING_TTL } from "@/lib/quran/reading";

interface ReadingPosition {
  surah: number;
  ayat: number;
  updatedAt: number;
}

const key = "quran-reading-progress-v1";
type Positions = Record<number, ReadingPosition>;

function validPositions(positions: Positions) {
  return Object.fromEntries(Object.entries(positions).filter(([, position]) =>
    position && Number.isInteger(position.surah) && position.surah >= 1 && position.surah <= 114 &&
    Number.isInteger(position.ayat) && position.ayat > 0 &&
    position.updatedAt + READING_TTL > Date.now(),
  ));
}

function persist(positions: Positions) {
  try {
    localStorage.setItem(key, JSON.stringify(positions));
  } catch {
    // Reading continues when browser storage is unavailable.
  }
}

interface ReadingState {
  positions: Positions;
  hydrated: boolean;
  hydrate: () => void;
  record: (surah: number, ayat: number) => void;
}

export const useReadingProgress = create<ReadingState>((set, get) => ({
  positions: {},
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    let positions: Positions = {};
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
      positions = validPositions(saved ?? {});
      if (Object.keys(saved ?? {}).length !== Object.keys(positions).length) persist(positions);
    } catch {
      // A malformed record can be replaced on the next reading position.
    }
    set({ positions, hydrated: true });
  },
  record: (surah, ayat) => {
    get().hydrate();
    const positions = validPositions(get().positions);
    const previous = positions[surah];
    const now = Date.now();
    if (previous?.ayat === ayat && now - previous.updatedAt < 60_000) return;
    positions[surah] = { surah, ayat, updatedAt: now };
    set({ positions });
    persist(positions);
  },
}));

export function latestPosition(positions: Positions) {
  return Object.values(validPositions(positions)).sort((a, b) => b.updatedAt - a.updatedAt)[0];
}
