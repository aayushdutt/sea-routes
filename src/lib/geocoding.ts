import type { Place, SearchResult } from "./types";

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return [];

    const data = await res.json();

    return (data.features ?? []).map(
      (f: {
        geometry: { coordinates: [number, number] };
        properties: {
          name?: string;
          city?: string;
          country?: string;
          type?: string;
          state?: string;
        };
      }) => {
        const props = f.properties;
        const name = props.name || props.city || "Unknown";
        const parts = [name];
        if (props.state) parts.push(props.state);
        if (props.country) parts.push(props.country);

        return {
          name: parts.join(", "),
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          country: props.country,
          type: props.type,
        };
      },
    );
  } catch {
    return [];
  }
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<Place | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
    );
    if (!res.ok) return null;

    const data = await res.json();
    if (data.error) return null;

    const addr = data.address ?? {};
    const name =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.county ||
      addr.state ||
      addr.country ||
      data.display_name?.split(",")[0] ||
      "Unknown location";

    const parts = [name];
    if (addr.country && addr.country !== name) parts.push(addr.country);

    return { name: parts.join(", "), lat, lng, country: addr.country };
  } catch {
    return null;
  }
}
