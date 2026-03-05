"use client";

import { SPEED_MAX_KNOTS, SPEED_MIN_KNOTS } from "@/lib/constants";
import { getCanalById } from "@/lib/canals";
import type { RouteResult } from "@/lib/types";
import { formatDuration } from "@/lib/utils";

interface RouteInfoProps {
  route: RouteResult | null;
  altRoute: RouteResult | null;
  isLoadingAlt: boolean;
  error: string | null;
  speedKnots: number;
  onSpeedChange: (knots: number) => void;
  onShowAlternative: (avoidZones: string[]) => void;
  onHideAlternative: () => void;
}

export function RouteInfo({
  route,
  altRoute,
  isLoadingAlt,
  error,
  speedKnots,
  onSpeedChange,
  onShowAlternative,
  onHideAlternative,
}: RouteInfoProps) {
  if (error) {
    return (
      <div className="absolute right-4 bottom-4 left-4 z-10 animate-in fade-in slide-in-from-bottom-2 duration-300 rounded-2xl border border-orange-500/20 bg-black/65 p-4 backdrop-blur-xl md:left-auto md:w-[360px]">
        <p className="text-sm text-orange-300/90">{error}</p>
        <p className="mt-1 text-xs text-white/30">
          Try selecting coastal cities or major ports.
        </p>
      </div>
    );
  }

  if (!route) return null;

  const detectedZones = route.detectedCanals ?? [];
  const showComparison = altRoute !== null;

  return (
    <div className="absolute right-4 bottom-4 left-4 z-10 animate-in fade-in slide-in-from-bottom-2 duration-300 rounded-2xl border border-white/10 bg-black/65 p-4 backdrop-blur-xl md:left-auto md:w-[360px]">

      {/* Distance stats — single or comparison */}
      {showComparison ? (
        <div className="mb-4 grid grid-cols-2 gap-3">
          {/* Primary */}
          <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3 py-2">
            <div className="mb-1 flex items-center gap-1.5">
              <div className="h-1.5 w-3 rounded-full bg-cyan-400" />
              <span className="text-[10px] text-white/40">
                via {detectedZones.map(id => getCanalById(id)?.name).join(" & ") || "primary"}
              </span>
            </div>
            <div className="text-base font-semibold tabular-nums text-white">
              {route.distanceKm.toLocaleString()} km
            </div>
            <div className="text-xs text-white/40">
              {route.distanceNm.toLocaleString()} nm ·{" "}
              {formatDuration(route.distanceNm, speedKnots)}
            </div>
          </div>
          {/* Alternative */}
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2">
            <div className="mb-1 flex items-center gap-1.5">
              <div className="h-1.5 w-3 rounded-full bg-amber-400" />
              <span className="text-[10px] text-white/40">
                via{" "}
                {detectedZones
                  .map((id) => getCanalById(id)?.alternativeName)
                  .join(" & ") || "alternative"}
              </span>
            </div>
            <div className="text-base font-semibold tabular-nums text-white">
              {altRoute.distanceKm.toLocaleString()} km
            </div>
            <div className="text-xs text-white/40">
              {altRoute.distanceNm.toLocaleString()} nm ·{" "}
              {formatDuration(altRoute.distanceNm, speedKnots)}
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-x-4">
          <div>
            <div className="text-xl font-semibold tabular-nums text-white">
              {route.distanceKm.toLocaleString()}
            </div>
            <div className="text-xs text-white/35">kilometers</div>
          </div>
          <div>
            <div className="text-xl font-semibold tabular-nums text-white">
              {route.distanceNm.toLocaleString()}
            </div>
            <div className="text-xs text-white/35">nautical miles</div>
          </div>
        </div>
      )}

      {/* Canal badges (only when not yet comparing) */}
      {!showComparison && detectedZones.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {detectedZones.map((id) => {
            const canal = getCanalById(id);
            if (!canal) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onShowAlternative(detectedZones)}
                disabled={isLoadingAlt}
                className="flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-300/80 transition-colors hover:border-cyan-500/40 hover:bg-cyan-500/15 hover:text-cyan-200 disabled:opacity-50"
              >
                via {canal.name}
                <span className="text-white/30">·</span>
                <span>
                  {isLoadingAlt ? "loading…" : `Compare ${canal.alternativeName} →`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Hide alternative link */}
      {showComparison && (
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={onHideAlternative}
            className="text-[11px] text-white/30 transition-colors hover:text-white/60"
          >
            Hide alternative
          </button>
        </div>
      )}

      {/* Speed slider */}
      <div className="border-t border-white/8 pt-3">
        <div className="flex items-center gap-3">
          <span className="w-12 shrink-0 text-xs text-white/35">Speed</span>
          <input
            type="range"
            min={SPEED_MIN_KNOTS}
            max={SPEED_MAX_KNOTS}
            step={1}
            value={speedKnots}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="h-1 flex-1 cursor-pointer accent-cyan-400"
          />
          <span className="w-14 text-right text-sm tabular-nums text-white/80">
            {speedKnots} kn
          </span>
        </div>
        {!showComparison && (
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xs text-white/35">Transit time</span>
            <span className="text-sm font-medium text-white/80">
              {formatDuration(route.distanceNm, speedKnots)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
