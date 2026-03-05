"use client";

import type { Place } from "@/lib/types";
import { PlaceSearch } from "./place-search";

interface SearchPanelProps {
  origin: Place | null;
  destination: Place | null;
  activeField: "origin" | "destination" | null;
  onOriginSelect: (place: Place) => void;
  onDestinationSelect: (place: Place) => void;
  onClearAll: () => void;
  onClearOrigin: () => void;
  onClearDestination: () => void;
  onOriginFocus: () => void;
  onDestinationFocus: () => void;
  onSwap: () => void;
}

export function SearchPanel({
  origin,
  destination,
  activeField,
  onOriginSelect,
  onDestinationSelect,
  onClearAll,
  onClearOrigin,
  onClearDestination,
  onOriginFocus,
  onDestinationFocus,
  onSwap,
}: SearchPanelProps) {
  const hasAny = origin !== null || destination !== null;

  return (
    <div className="absolute top-4 left-4 z-10 w-[calc(100%-2rem)] rounded-2xl border border-white/10 bg-black/65 p-4 shadow-2xl backdrop-blur-xl md:w-[360px]">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-base font-semibold tracking-tight text-white/90">
          Sea Routes
        </h1>
        {hasAny && (
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-white/55 transition-all hover:border-white/30 hover:bg-white/10 hover:text-white/90"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <PlaceSearch
          id="origin-input"
          label="Origin"
          variant="origin"
          value={origin}
          isActive={activeField === "origin"}
          onSelect={onOriginSelect}
          onClear={onClearOrigin}
          onFocus={onOriginFocus}
        />

        <div className="flex justify-center py-0.5">
          <button
            type="button"
            onClick={onSwap}
            disabled={!origin && !destination}
            title="Swap"
            className="rounded-full border border-white/10 bg-white/5 p-1.5 text-white/40 transition-all hover:bg-white/10 hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-20"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 3v18M3 7l4-4 4 4M17 21V3m-4 14 4 4 4-4" />
            </svg>
          </button>
        </div>

        <PlaceSearch
          id="destination-input"
          label="Destination"
          variant="destination"
          value={destination}
          isActive={activeField === "destination"}
          onSelect={onDestinationSelect}
          onClear={onClearDestination}
          onFocus={onDestinationFocus}
        />
      </div>

      {activeField && (
        <p className="mt-3 text-[11px] text-white/25">
          {activeField === "origin"
            ? "Click the globe to set origin"
            : "Click the globe to set destination"}
        </p>
      )}
    </div>
  );
}
