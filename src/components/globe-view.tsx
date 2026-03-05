"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import { COLORS, GLOBE } from "@/lib/constants";
import type { Place, RouteResult } from "@/lib/types";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

interface GlobeViewProps {
  origin: Place | null;
  destination: Place | null;
  route: RouteResult | null;
  altRoute: RouteResult | null;
  onGlobeClick: (lat: number, lng: number) => void;
}

export function GlobeView({
  origin,
  destination,
  route,
  altRoute,
  onGlobeClick,
}: GlobeViewProps) {
  const globeRef = useRef<GlobeMethods>(undefined);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    function updateSize() {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    }
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = GLOBE.autoRotateSpeed;
  }, []);

  // Animate camera when points change
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const controls = globe.controls();
    if (origin && destination) {
      const midLat = (origin.lat + destination.lat) / 2;
      const midLng = (origin.lng + destination.lng) / 2;
      globe.pointOfView({ lat: midLat, lng: midLng, altitude: 2 }, 1000);
      controls.autoRotate = false;
    } else if (origin) {
      globe.pointOfView({ lat: origin.lat, lng: origin.lng, altitude: 1.5 }, 1000);
    } else if (destination) {
      globe.pointOfView({ lat: destination.lat, lng: destination.lng, altitude: 1.5 }, 1000);
    } else {
      controls.autoRotate = true;
    }
  }, [origin?.lat, origin?.lng, destination?.lat, destination?.lng]);

  const points = [
    ...(origin
      ? [
          {
            lat: origin.lat,
            lng: origin.lng,
            color: COLORS.origin,
            label: origin.name,
          },
        ]
      : []),
    ...(destination
      ? [
          {
            lat: destination.lat,
            lng: destination.lng,
            color: COLORS.destination,
            label: destination.name,
          },
        ]
      : []),
  ];

  const paths = [
    ...(route ? [{ coords: route.pathCoords, color: COLORS.route, animateTime: GLOBE.pathDashAnimateTime }] : []),
    ...(altRoute ? [{ coords: altRoute.pathCoords, color: COLORS.altRoute, animateTime: GLOBE.altPathDashAnimateTime }] : []),
  ];

  const showHint = !origin && !destination;

  return (
    <div className="absolute inset-0">
      {dimensions.width > 0 && (
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
          backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
          atmosphereColor={GLOBE.atmosphereColor}
          atmosphereAltitude={GLOBE.atmosphereAltitude}
          pointsData={points}
          pointLat="lat"
          pointLng="lng"
          pointColor="color"
          pointRadius={GLOBE.pointRadius}
          pointAltitude={GLOBE.pointAltitude}
          pointLabel="label"
          pathsData={paths}
          pathPoints="coords"
          pathPointLat={(p: unknown) => (p as [number, number])[0]}
          pathPointLng={(p: unknown) => (p as [number, number])[1]}
          pathColor={(p: unknown) => (p as { color: string }).color}
          pathStroke={GLOBE.pathStroke}
          pathDashLength={GLOBE.pathDashLength}
          pathDashGap={GLOBE.pathDashGap}
          pathDashAnimateTime={(p: unknown) => (p as { animateTime: number }).animateTime}
          onGlobeReady={handleGlobeReady}
          onGlobeClick={({ lat, lng }: { lat: number; lng: number }) =>
            onGlobeClick(lat, lng)
          }
        />
      )}
      {showHint && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs text-white/40 backdrop-blur-sm">
          Click the globe or search to place points
        </div>
      )}
    </div>
  );
}
