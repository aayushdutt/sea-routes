import type { Place, RouteResult } from "./types";

export async function calculateRoute(
  origin: Place,
  destination: Place,
  avoidZones: string[] = [],
): Promise<RouteResult> {
  const res = await fetch("/api/sea-route", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      origin: { lat: origin.lat, lng: origin.lng },
      destination: { lat: destination.lat, lng: destination.lng },
      avoidZones,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Failed to calculate route");
  }

  return res.json();
}
