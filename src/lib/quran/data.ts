import { readFile } from "node:fs/promises";
import path from "node:path";
import index from "@/data/quran/quran.json";
import type { Surah, SurahSummary } from "@/types/Surah";

export const surahIndex: SurahSummary[] = index.map(
  ({ nomor, nama, nama_latin, jumlah_ayat, tempat_turun, arti }) => ({
    nomor, nama, nama_latin, jumlah_ayat, tempat_turun, arti,
  }),
);

export { index as fullSurahIndex };

const surahs = new Map<number, Promise<Surah>>();

export function readSurah(id: number) {
  const cached = surahs.get(id);
  if (cached) return cached;

  const file = path.join(process.cwd(), "src/data/quran/surahs", `surah-${id}.json`);
  const pending = readFile(file, "utf8").then((data) => JSON.parse(data) as Surah)
    .catch((error: unknown) => {
      surahs.delete(id);
      throw error;
    });
  surahs.set(id, pending);
  return pending;
}
