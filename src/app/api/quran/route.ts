import { NextResponse } from "next/server";
import { fullSurahIndex } from "@/lib/quran/data";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(fullSurahIndex, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
