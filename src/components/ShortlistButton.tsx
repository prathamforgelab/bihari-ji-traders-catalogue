"use client";

import React from "react";
import { Heart } from "lucide-react";
import { useSavedShortlist, type SavedShortlistItem } from "./SavedShortlistContext";

export function ShortlistButton({ item }: { item: SavedShortlistItem }) {
  const { isSaved, toggleSaved } = useSavedShortlist();
  const saved = isSaved(item.id);

  return (
    <button
      type="button"
      onClick={() => toggleSaved(item)}
      aria-pressed={saved}
      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
        saved
          ? "border-[#B91C1C] bg-red-50 text-[#B91C1C]"
          : "border-stone-300 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50"
      }`}
    >
      <Heart
        className={`h-4 w-4 ${saved ? "fill-[#B91C1C] text-[#B91C1C]" : ""}`}
        aria-hidden="true"
      />
      <span>{saved ? "Saved in Shortlist" : "Save to Shortlist"}</span>
    </button>
  );
}
