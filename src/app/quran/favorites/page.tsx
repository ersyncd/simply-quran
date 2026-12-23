import SurahDirectory from "@/components/quran/surahDirectory";
import { surahIndex } from "@/lib/quran/data";

export default function FavoritesPage() {
  return <SurahDirectory surahs={surahIndex} favorites />;
}
