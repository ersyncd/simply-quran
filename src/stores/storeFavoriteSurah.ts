"use client";

import { useEffect } from "react";
import { create } from "zustand";

import type { Ayat } from "@/types/Surah";

export type FavoriteAyat = Pick<Ayat, "nomor" | "ar" | "idn">;
type VerseGroups = Record<number, FavoriteAyat[]>;

function readVerseGroups(): VerseGroups {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("favoriteAyat") ?? "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    const groups: VerseGroups = {};
    for (const [key, items] of Object.entries(saved)) {
      const id = Number(key);
      if (!Number.isInteger(id) || id < 1 || id > 114 || !Array.isArray(items)) continue;
      const verses = new Map<number, FavoriteAyat>();
      for (const item of items) {
        if (item && Number.isInteger(item.nomor) && item.nomor > 0 && item.nomor <= 286 &&
            typeof item.ar === "string" && typeof item.idn === "string") {
          verses.set(item.nomor, { nomor: item.nomor, ar: item.ar, idn: item.idn });
        }
      }
      if (verses.size) groups[id] = [...verses.values()].sort((a, b) => a.nomor - b.nomor);
    }
    return groups;
  } catch {
    return {};
  }
}

function save(key: string, value: number[] | VerseGroups) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current session keeps the updated favorites.
  }
}

interface FavoriteState {
  ids: number[];
  verses: VerseGroups;
  hydrated: boolean;
  hydrate: () => void;
  setSurah: (id: number, favorite: boolean) => void;
  setVerse: (id: number, ayat: FavoriteAyat, favorite: boolean) => void;
}

const useFavorites = create<FavoriteState>((set, get) => ({
  ids: [],
  verses: {},
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    let ids: number[] = [];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("favoriteSurah") ?? "[]");
      if (Array.isArray(saved)) {
        const values = saved.map((item) => typeof item === "number" ? item : item?.favorite === true ? item.nomor : null);
        ids = [...new Set(values.filter((value): value is number => Number.isInteger(value) && value >= 1 && value <= 114))];
      }
    } catch {
      // Invalid or unavailable storage starts with an empty list.
    }
    set({ ids, verses: readVerseGroups(), hydrated: true });
  },
  setSurah: (id, favorite) => {
    get().hydrate();
    const { ids } = get();
    if (ids.includes(id) === favorite) return;
    const next = favorite ? [...ids, id] : ids.filter((value) => value !== id);
    set({ ids: next });
    save("favoriteSurah", next);
  },
  setVerse: (id, ayat, favorite) => {
    get().hydrate();
    const verses = { ...get().verses };
    const group = verses[id] ?? [];
    if (group.some((item) => item.nomor === ayat.nomor) === favorite) return;
    const { nomor, ar, idn } = ayat;
    const next = favorite
      ? [...group, { nomor, ar, idn }].sort((a, b) => a.nomor - b.nomor)
      : group.filter((item) => item.nomor !== nomor);
    if (next.length) verses[id] = next;
    else delete verses[id];
    set({ verses });
    save("favoriteAyat", verses);
  },
}));

export default function useStoreFavoriteSurah<T>(selector: (state: FavoriteState) => T) {
  const value = useFavorites(selector);
  const hydrate = useFavorites((state) => state.hydrate);
  useEffect(() => hydrate(), [hydrate]);
  return value;
}
