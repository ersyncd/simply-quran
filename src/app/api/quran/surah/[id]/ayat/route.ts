import { NextResponse, type NextRequest } from "next/server";
import { readSurah } from "@/lib/quran/data";
import { AYAT_BATCH_SIZE, parseSurahId } from "@/lib/quran/reading";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const surahId = parseSurahId(id);
  if (surahId === null) {
    return NextResponse.json({ error: "Invalid ID" }, { status: /^\d+$/.test(id) ? 404 : 400 });
  }

  const query = request.nextUrl.searchParams;
  const start = Number(query.get("start") ?? "1");
  const end = Number(query.get("end") ?? String(AYAT_BATCH_SIZE));
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || start > end) {
    return NextResponse.json({ error: "Invalid start or end" }, { status: 400 });
  }

  const { ayat } = await readSurah(surahId);
  return NextResponse.json(ayat.slice(start - 1, end), {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
