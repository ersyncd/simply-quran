import { notFound } from "next/navigation";
import SurahReader from "@/components/quran/surahReader";
import { readSurah, surahIndex } from "@/lib/quran/data";
import { AYAT_BATCH_SIZE, parseSurahId } from "@/lib/quran/reading";

export function generateStaticParams() {
  return surahIndex.map(({ nomor }) => ({ id: String(nomor) }));
}

export default async function SurahPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseSurahId((await params).id);
  if (id === null) notFound();

  const { ayat, nomor, nama, nama_latin, arti, jumlah_ayat, tempat_turun } = await readSurah(id);
  return (
    <SurahReader
      key={id}
      surah={{ nomor, nama, nama_latin, arti, jumlah_ayat, tempat_turun }}
      firstAyat={ayat.slice(0, AYAT_BATCH_SIZE)}
    />
  );
}
