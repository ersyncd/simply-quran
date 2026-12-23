"use client";

import { Heart } from "lucide-react";
import useStoreFavoriteSurah from "@/stores/storeFavoriteSurah";

export default function SaveFavoriteButton({ id, name }: { id: number; name: string }) {
  const favorite = useStoreFavoriteSurah((state) => state.ids.includes(id));
  const toggle = useStoreFavoriteSurah((state) => state.toggle);
  return (
    <button
      type="button"
      aria-label={`Favorit ${name}`}
      aria-pressed={favorite}
      onClick={() => toggle(id)}
      className="grid size-11 shrink-0 place-items-center rounded-lg text-emerald-800 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-950"
    >
      <Heart size={20} aria-hidden="true" className={favorite ? "fill-current" : ""} />
    </button>
  );
}
