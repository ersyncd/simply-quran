"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { defaultReciter, reciters } from "@/lib/quran/reciters";

interface ReadingStyle {
  fontSize: number;
  fontFamily: string;
}

export interface Settings {
  arabicStyle: ReadingStyle;
  latinStyle: ReadingStyle;
  murottal: { reciter: string };
}

export const defaultSettings: Settings = {
  arabicStyle: { fontSize: 32, fontFamily: "Amiri Quran, serif" },
  latinStyle: { fontSize: 17, fontFamily: "sans-serif" },
  murottal: { reciter: defaultReciter },
};

function normalizeStyle(value: ReadingStyle | undefined, fallback: ReadingStyle) {
  const fontSize = value?.fontSize;
  const fontFamily = value?.fontFamily;
  return {
    fontSize: typeof fontSize === "number" && Number.isFinite(fontSize)
      ? Math.min(56, Math.max(12, fontSize)) : fallback.fontSize,
    fontFamily: typeof fontFamily === "string" && fontFamily !== "Amiri" && fontFamily
      ? fontFamily : fallback.fontFamily,
  };
}

interface SettingsState {
  setting: Settings;
  hydrated: boolean;
  hydrate: () => void;
  setSetting: (update: Settings | ((previous: Settings) => Settings)) => void;
}

const useSettingsStore = create<SettingsState>((set, get) => ({
  setting: defaultSettings,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    let setting = defaultSettings;
    try {
      const saved = JSON.parse(localStorage.getItem("settings") ?? "null") as Partial<Settings> | null;
      const reciter = saved?.murottal?.reciter;
      setting = {
        arabicStyle: normalizeStyle(saved?.arabicStyle, defaultSettings.arabicStyle),
        latinStyle: normalizeStyle(saved?.latinStyle, defaultSettings.latinStyle),
        murottal: { reciter: reciter && reciters.some(({ code }) => code === reciter) ? reciter : defaultReciter },
      };
    } catch {
      // Invalid or unavailable storage falls back to the defaults.
    }
    set({ setting, hydrated: true });
  },
  setSetting: (update) => {
    get().hydrate();
    const setting = typeof update === "function" ? update(get().setting) : update;
    set({ setting });
    try {
      localStorage.setItem("settings", JSON.stringify(setting));
    } catch {
      // The current session keeps the new preference.
    }
  },
}));

export default function useSettings() {
  const settings = useSettingsStore();
  useEffect(() => settings.hydrate(), [settings.hydrate]);
  return settings;
}
