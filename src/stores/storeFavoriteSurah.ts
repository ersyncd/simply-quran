"use client";

import { useEffect } from "react";
import { create } from "zustand";

interface FavoriteState {
  ids: number[];
  hydrated: boolean;
  hydrate: () => void;
  toggle: (id: number) => void;
}

const useFavorites = create<FavoriteState>((set, get) => ({
  ids: [],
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
    set({ ids, hydrated: true });
  },
  toggle: (id) => {
    get().hydrate();
    const { ids } = get();
    const next = ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
    set({ ids: next });
    try {
      localStorage.setItem("favoriteSurah", JSON.stringify(next));
    } catch {
      // The current session keeps the updated list.
    }
  },
}));

export default function useStoreFavoriteSurah<T>(selector: (state: FavoriteState) => T) {
  const value = useFavorites(selector);
  const hydrate = useFavorites((state) => state.hydrate);
  useEffect(() => hydrate(), [hydrate]);
  return value;
}
