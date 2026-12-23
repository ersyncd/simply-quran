export const AYAT_BATCH_SIZE = 10;
export const READING_TTL = 30 * 24 * 60 * 60 * 1000;

export function parseSurahId(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return id >= 1 && id <= 114 ? id : null;
}

export function batchStart(ayat: number) {
  return Math.floor((ayat - 1) / AYAT_BATCH_SIZE) * AYAT_BATCH_SIZE + 1;
}

export function surahHref(id: number, ayat?: number) {
  return `/quran/surah/${id}${ayat ? `#ayat-${ayat}` : ""}`;
}
