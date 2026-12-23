"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/controls";
import { useNotify } from "@/components/ui/notifications";
import useStoreFavoriteSurah, { type FavoriteAyat } from "@/stores/storeFavoriteSurah";

export default function SaveFavoriteButton({ id, name, ayat }: { id: number; name: string; ayat?: FavoriteAyat }) {
  const favorite = useStoreFavoriteSurah((state) => ayat
    ? Boolean(state.verses[id]?.some((item) => item.nomor === ayat.nomor))
    : state.ids.includes(id));
  const setSurah = useStoreFavoriteSurah((state) => state.setSurah);
  const setVerse = useStoreFavoriteSurah((state) => state.setVerse);
  const notify = useNotify();
  const label = `Favorit ${ayat ? name : `surah ${name}`}`;

  function setFavorite(next: boolean) {
    if (ayat) setVerse(id, ayat, next);
    else setSurah(id, next);
  }

  return (
    <Button variant="icon" aria-label={label} aria-pressed={favorite} title={label} onClick={() => {
      setFavorite(!favorite);
      notify({
        message: favorite ? `${name} dihapus dari favorit.` : `${name} disimpan ke favorit.`,
        undo: () => setFavorite(favorite),
      });
    }}>
      <Heart size={ayat ? 17 : 20} aria-hidden="true" className={favorite ? "fill-current" : ""} />
    </Button>
  );
}
