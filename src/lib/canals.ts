export interface CanalZone {
  id: string;
  name: string;
  alternativeName: string;
  /** [lng, lat] bounding box in GeoJSON coordinate order */
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

export const CANAL_ZONES: CanalZone[] = [
  {
    id: "suez",
    name: "Suez Canal",
    alternativeName: "Cape of Good Hope",
    minLng: 31.5,
    maxLng: 33.5,
    minLat: 29.8,
    maxLat: 32.3,
  },
  {
    id: "panama",
    name: "Panama Canal",
    alternativeName: "Cape Horn",
    minLng: -80.5,
    maxLng: -78.5,
    minLat: 8.5,
    maxLat: 9.5,
  },
  {
    id: "kiel",
    name: "Kiel Canal",
    alternativeName: "Around Denmark",
    minLng: 9.0,
    maxLng: 11.0,
    minLat: 53.8,
    maxLat: 54.6,
  },
];

/**
 * pathCoords are [lat, lng] pairs (globe.gl format).
 * Canal zones use [lng, lat] (GeoJSON), so we reverse when comparing.
 */
export function detectCanals(pathCoords: [number, number][]): string[] {
  const detected = new Set<string>();
  for (const [lat, lng] of pathCoords) {
    for (const zone of CANAL_ZONES) {
      if (detected.has(zone.id)) continue;
      if (
        lng >= zone.minLng &&
        lng <= zone.maxLng &&
        lat >= zone.minLat &&
        lat <= zone.maxLat
      ) {
        detected.add(zone.id);
      }
    }
    if (detected.size === CANAL_ZONES.length) break;
  }
  return [...detected];
}

const CANAL_MAP = new Map(CANAL_ZONES.map((z) => [z.id, z]));

export function getCanalById(id: string): CanalZone | undefined {
  return CANAL_MAP.get(id);
}
