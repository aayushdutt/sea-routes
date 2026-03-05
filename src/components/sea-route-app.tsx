"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SPEED_KNOTS } from "@/lib/constants";
import { reverseGeocode } from "@/lib/geocoding";
import { calculateRoute } from "@/lib/sea-route";
import type { Place, RouteResult } from "@/lib/types";
import { GlobeView } from "./globe-view";
import { RouteInfo } from "./route-info";
import { SearchPanel } from "./search-panel";

export function SeaRouteApp() {
  const [origin, setOrigin] = useState<Place | null>(null);
  const [destination, setDestination] = useState<Place | null>(null);
  const [activeField, setActiveField] = useState<"origin" | "destination" | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [altRoute, setAltRoute] = useState<RouteResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAlt, setIsLoadingAlt] = useState(false);
  const [speedKnots, setSpeedKnots] = useState(DEFAULT_SPEED_KNOTS);

  // Auto-calculate alternative route when canals detected
  useEffect(() => {
    if (!route || route.detectedCanals.length === 0 || !origin || !destination) {
      setAltRoute(null);
      setIsLoadingAlt(false);
      return;
    }
    let cancelled = false;
    setIsLoadingAlt(true);
    calculateRoute(origin, destination, route.detectedCanals)
      .then((result) => { if (!cancelled) setAltRoute(result); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setIsLoadingAlt(false); });
    return () => { cancelled = true; };
  }, [route]);

  // Calculate primary route
  useEffect(() => {
    if (!origin || !destination) {
      setRoute(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    calculateRoute(origin, destination)
      .then((result) => {
        if (!cancelled) { setRoute(result); setError(null); }
      })
      .catch((err) => {
        if (!cancelled) {
          setRoute(null);
          setError(err instanceof Error ? err.message : "No sea route found.");
        }
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [origin?.lat, origin?.lng, destination?.lat, destination?.lng]);

  function handleSwap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleClearAll() {
    setOrigin(null);
    setDestination(null);
    setAltRoute(null);
    setIsLoadingAlt(false);
    setActiveField(null);
  }

  function handleClearOrigin() {
    setOrigin(null);
    setActiveField("origin");
  }

  function handleClearDestination() {
    setDestination(null);
    setActiveField("destination");
  }

  async function handleGlobeClick(lat: number, lng: number) {
    // Determine target field synchronously — before any async gap
    const field =
      activeField === "origin" ? "origin" :
      activeField === "destination" ? "destination" :
      !origin ? "origin" : "destination";

    // Place immediately with coordinate label for instant feedback
    const placeholder: Place = {
      name: `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lng).toFixed(2)}°${lng >= 0 ? "E" : "W"}`,
      lat,
      lng,
    };
    if (field === "origin") {
      setOrigin(placeholder);
      setActiveField("destination");
    } else {
      setDestination(placeholder);
      setActiveField(null);
    }

    // Enrich with geocoded name; skip if the user already changed this point
    const place = await reverseGeocode(lat, lng);
    if (!place) return;
    if (field === "origin") {
      setOrigin((prev) => (prev?.lat === lat && prev?.lng === lng ? place : prev));
    } else {
      setDestination((prev) => (prev?.lat === lat && prev?.lng === lng ? place : prev));
    }
  }

  async function handleShowAlternative(avoidZones: string[]) {
    if (!origin || !destination) return;
    setIsLoadingAlt(true);
    try {
      const result = await calculateRoute(origin, destination, avoidZones);
      setAltRoute(result);
    } catch {
      // silently fail — canal badge stays visible, user can retry
    } finally {
      setIsLoadingAlt(false);
    }
  }

  function handleHideAlternative() {
    setAltRoute(null);
  }

  return (
    <div className="relative h-screen w-screen bg-black">
      <GlobeView
        origin={origin}
        destination={destination}
        route={route}
        altRoute={altRoute}
        onGlobeClick={handleGlobeClick}
      />

      <SearchPanel
        origin={origin}
        destination={destination}
        activeField={activeField}
        onOriginSelect={(place) => { setOrigin(place); setActiveField("destination"); }}
        onDestinationSelect={(place) => { setDestination(place); setActiveField(null); }}
        onClearAll={handleClearAll}
        onClearOrigin={handleClearOrigin}
        onClearDestination={handleClearDestination}
        onOriginFocus={() => setActiveField("origin")}
        onDestinationFocus={() => setActiveField("destination")}
        onSwap={handleSwap}
      />

      {isLoading && (
        <div className="absolute right-4 bottom-4 left-4 z-10 rounded-2xl border border-white/10 bg-black/65 p-4 text-center backdrop-blur-xl md:left-auto md:w-[360px]">
          <p className="text-sm text-white/40">Calculating route…</p>
        </div>
      )}

      {!isLoading && (
        <RouteInfo
          route={route}
          altRoute={altRoute}
          isLoadingAlt={isLoadingAlt}
          error={error}
          speedKnots={speedKnots}
          onSpeedChange={setSpeedKnots}
          onShowAlternative={handleShowAlternative}
          onHideAlternative={handleHideAlternative}
        />
      )}
    </div>
  );
}
