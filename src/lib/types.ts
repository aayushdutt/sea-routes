export interface Place {
  name: string;
  lat: number;
  lng: number;
  country?: string;
}

export interface RouteResult {
  pathCoords: [number, number][];
  distanceKm: number;
  distanceNm: number;
  detectedCanals: string[];
}

export interface SearchResult {
  name: string;
  lat: number;
  lng: number;
  country?: string;
  type?: string;
}
