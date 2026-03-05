/**
 * Server-side only.
 *
 * Loads and prepares the vendored MARNET maritime network for pathfinding.
 *
 * The raw network has vertices at both [+180, lat] and [-180, lat] along the
 * antimeridian. geojson-path-finder keys vertices by coordinate string, so
 * these become two disconnected nodes with no bridging edges — Dijkstra cannot
 * cross the Pacific and routes the wrong way around the globe instead.
 * Normalizing lng -180 → 180 merges them into a single vertex, fixing
 * trans-Pacific routing.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfMeta = require("@turf/meta");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfHelpers = require("@turf/helpers");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rhumbDistance = require("@turf/rhumb-distance").default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pointToLineDistance = require("@turf/point-to-line-distance").default;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rawMarnet = require("@/data/marnet.json");

// biome-ignore lint/suspicious/noExplicitAny: geojson
type GeoJsonNetwork = any;

function normalizeAntimeridian(network: GeoJsonNetwork): GeoJsonNetwork {
  return {
    ...network,
    // biome-ignore lint/suspicious/noExplicitAny: geojson
    features: network.features.map((f: any) => ({
      ...f,
      geometry: {
        ...f.geometry,
        coordinates: f.geometry.coordinates.map((c: number[]) =>
          c[0] === -180 ? [180, c[1]] : c,
        ),
      },
    })),
  };
}

export const marnet: GeoJsonNetwork = normalizeAntimeridian(rawMarnet);

/**
 * Snaps a GeoJSON Point to the nearest vertex in the given network.
 * Finds the nearest line first (by point-to-line distance), then the nearest
 * vertex on that line (by rhumb distance).
 */
export function snapToNetwork(
  // biome-ignore lint/suspicious/noExplicitAny: geojson
  point: any,
  network: GeoJsonNetwork,
  // biome-ignore lint/suspicious/noExplicitAny: geojson
): any {
  let nearestLineIndex = 0;
  let minLineDist = 30000;

  // biome-ignore lint/suspicious/noExplicitAny: geojson
  turfMeta.featureEach(network, (feature: any, i: number) => {
    const dist = pointToLineDistance(point, feature, { units: "kilometers" });
    if (dist < minLineDist) {
      minLineDist = dist;
      nearestLineIndex = i;
    }
  });

  let nearestVertexDist: number | null = null;
  let nearestCoord: number[] | null = null;

  turfMeta.coordEach(
    network.features[nearestLineIndex],
    (coord: number[]) => {
      const dist = rhumbDistance(point, coord);
      if (nearestVertexDist === null || dist < nearestVertexDist) {
        nearestVertexDist = dist;
        nearestCoord = coord;
      }
    },
  );

  return turfHelpers.point(nearestCoord);
}
