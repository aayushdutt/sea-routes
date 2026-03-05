/**
 * Server-side only. Caches RouteFinder instances per avoidZones combination.
 * RouteFinder init is ~37ms — cached after first call.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RouteFinder = require("geojson-path-finder").default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfMeta = require("@turf/meta");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfHelpers = require("@turf/helpers");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rhumbDistance = require("@turf/rhumb-distance").default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pointToLineDistance = require("@turf/point-to-line-distance").default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const marnet = require("searoute-js/data/marnet_densified.json");

import { CANAL_ZONES } from "./canals";

interface FinderEntry {
  // biome-ignore lint/suspicious/noExplicitAny: external lib
  finder: any;
  // biome-ignore lint/suspicious/noExplicitAny: geojson
  network: any;
}

// Module-level cache: key is sorted avoidZones joined by comma (or "" for default)
const finderCache = new Map<string, FinderEntry>();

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
  if (finderCache.has(key)) return finderCache.get(key)!;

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

  const finder = new RouteFinder(network);
  const entry: FinderEntry = { finder, network };
  finderCache.set(key, entry);
  return entry;
}

/**
 * Replicated from searoute-js internals.
 * Snaps a GeoJSON Point feature to the nearest vertex in the given network.
 */
// biome-ignore lint/suspicious/noExplicitAny: geojson
export function snapToNetwork(point: any, network: any): any {
  let nearestLineIndex = 0;
  let distance = 30000;

  // biome-ignore lint/suspicious/noExplicitAny: geojson
  turfMeta.featureEach(network, (feature: any, ftIndex: number) => {
    const dist = pointToLineDistance(point, feature, { units: "kilometers" });
    if (dist < distance) {
      distance = dist;
      nearestLineIndex = ftIndex;
    }
  });

  let nearestVertexDist: number | null = null;
  let nearestCoord: number[] | null = null;

  turfMeta.coordEach(
    network.features[nearestLineIndex],
    (currentCoord: number[]) => {
      const distToVertex = rhumbDistance(point, currentCoord);
      if (nearestVertexDist === null || distToVertex < nearestVertexDist) {
        nearestVertexDist = distToVertex;
        nearestCoord = currentCoord;
      }
    },
  );

  return turfHelpers.point(nearestCoord);
}

