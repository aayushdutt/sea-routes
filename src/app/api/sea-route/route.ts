import { NextResponse } from "next/server";
import { detectCanals } from "@/lib/canals";
import { getFinderEntry, snapToNetwork } from "@/lib/route-finder-cache";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const searoute = require("searoute-js");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfHelpers = require("@turf/helpers");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const turfLength = require("@turf/length").default;

export async function POST(request: Request) {
  try {
    const { origin, destination, avoidZones = [] } = await request.json();

    if (
      !origin ||
      !destination ||
      typeof origin.lng !== "number" ||
      typeof origin.lat !== "number" ||
      typeof destination.lng !== "number" ||
      typeof destination.lat !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid origin or destination" },
        { status: 400 },
      );
    }

    const originPoint = turfHelpers.point([origin.lng, origin.lat]);
    const destPoint = turfHelpers.point([destination.lng, destination.lat]);

    let pathCoords: [number, number][];
    let distanceKm: number;

    if (avoidZones.length === 0) {
      // Default path — use searoute-js directly
      const route = searoute(originPoint, destPoint, "kilometers");
      if (!route) {
        return NextResponse.json(
          { error: "No sea route found between these locations" },
          { status: 404 },
        );
      }
      distanceKm = route.properties.length;
      pathCoords = route.geometry.coordinates.map((c: [number, number]) => [
        c[1],
        c[0],
      ]);
    } else {
      // Alternative path — filtered network + cached RouteFinder
      const { finder, network } = getFinderEntry(avoidZones);
      const snappedOrigin = snapToNetwork(originPoint, network);
      const snappedDest = snapToNetwork(destPoint, network);
      const route = finder.findPath(snappedOrigin, snappedDest);

      if (!route) {
        return NextResponse.json(
          {
            error: `No alternative route found avoiding ${avoidZones.join(", ")}`,
          },
          { status: 404 },
        );
      }

      const lineString = turfHelpers.lineString(route.path);
      distanceKm = turfLength(lineString, { units: "kilometers" });
      pathCoords = route.path.map((c: [number, number]) => [c[1], c[0]]);
    }

    const distanceNm = distanceKm / 1.852;
    const detectedCanals = detectCanals(pathCoords);

    return NextResponse.json({
      pathCoords,
      distanceKm: Math.round(distanceKm),
      distanceNm: Math.round(distanceNm),
      detectedCanals,
    });
  } catch (err) {
    console.error("Sea route error:", err);
    return NextResponse.json(
      { error: "Failed to calculate route" },
      { status: 500 },
    );
  }
}
