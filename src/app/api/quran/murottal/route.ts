import { NextResponse } from "next/server";
import { parseSurahId } from "@/lib/quran/reading";
import { recitationUrl } from "@/lib/quran/reciters";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const surah = parseSurahId(query.get("surah") ?? "");
  const code = query.get("reciter");

  if (surah === null || !code) {
    return NextResponse.json({ error: "Invalid surah or missing reciter" }, { status: 400 });
  }

  const audioUrl = recitationUrl(code, surah);
  if (!audioUrl) return NextResponse.json({ error: "Reciter not found" }, { status: 404 });

  return NextResponse.json({ audioUrl }, {
    headers: {
      "Cache-Control": "public, max-age=86400",
    },
  });
}
