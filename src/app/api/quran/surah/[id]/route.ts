import { NextResponse } from "next/server";
import { readSurah } from "@/lib/quran/data";
import { parseSurahId } from "@/lib/quran/reading";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const surahId = parseSurahId(id);
  if (surahId === null) {
    return NextResponse.json({ error: "Invalid ID" }, { status: /^\d+$/.test(id) ? 404 : 400 });
  }

  const surah = await readSurah(surahId);
  const { status: _status, ayat: _ayat, ...metadata } = surah as typeof surah & { status?: boolean };
  return NextResponse.json(metadata, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
