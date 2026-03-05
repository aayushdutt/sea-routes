/**
 * Server-side only.
 *
 * Caches RouteFinder instances keyed by the set of avoided canal zones.
 * RouteFinder initialisation over the full network takes ~37ms — caching
 * after the first call makes subsequent requests near-instant.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RouteFinder = require("geojson-path-finder").default;

import { CANAL_ZONES } from "./canals";
import { marnet, snapToNetwork } from "./maritime-network";

// biome-ignore lint/suspicious/noExplicitAny: geojson
type GeoJsonNetwork = any;

export interface FinderEntry {
  // biome-ignore lint/suspicious/noExplicitAny: external lib
  finder: any;
  network: GeoJsonNetwork;
}

const cache = new Map<string, FinderEntry>();

function cacheKey(avoidZones: string[]): string {
  return [...avoidZones].sort().join(",");
}

// biome-ignore lint/suspicious/noExplicitAny: geojson
function featureInZones(feature: any, zoneIds: string[]): boolean {
  const zones = CANAL_ZONES.filter((z) => zoneIds.includes(z.id));
  if (!zones.length) return false;
  // biome-ignore lint/suspicious/noExplicitAny: geojson coord
  return feature.geometry.coordinates.some((c: any[]) =>
    zones.some(
      (z) =>
        c[0] >= z.minLng &&
        c[0] <= z.maxLng &&
        c[1] >= z.minLat &&
        c[1] <= z.maxLat,
    ),
  );
}

export function getFinderEntry(avoidZones: string[]): FinderEntry {
  const key = cacheKey(avoidZones);
  const cached = cache.get(key);
  if (cached) return cached;

  const network =
    avoidZones.length === 0
      ? marnet
      : {
          ...marnet,
          // biome-ignore lint/suspicious/noExplicitAny: geojson
          features: (marnet as any).features.filter(
            // biome-ignore lint/suspicious/noExplicitAny: geojson
            (f: any) => !featureInZones(f, avoidZones),
          ),
        };

  const entry: FinderEntry = { finder: new RouteFinder(network), network };
  cache.set(key, entry);
  return entry;
}

export { snapToNetwork };
