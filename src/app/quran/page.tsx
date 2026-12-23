import SurahDirectory from "@/components/quran/surahDirectory";
import { surahIndex } from "@/lib/quran/data";

export default function QuranPage() {
  return <SurahDirectory surahs={surahIndex} />;
}
