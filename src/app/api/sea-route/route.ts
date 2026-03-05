import { NextResponse } from "next/server";
import { detectCanals } from "@/lib/canals";
import { getFinderEntry, snapToNetwork } from "@/lib/route-finder";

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

    const { finder, network } = getFinderEntry(avoidZones);
    const snappedOrigin = snapToNetwork(originPoint, network);
    const snappedDest = snapToNetwork(destPoint, network);
    const route = finder.findPath(snappedOrigin, snappedDest);

    if (!route) {
      return NextResponse.json(
        {
          error:
            avoidZones.length === 0
              ? "No sea route found between these locations"
              : `No alternative route found avoiding ${avoidZones.join(", ")}`,
        },
        { status: 404 },
      );
    }

    const lineString = turfHelpers.lineString(route.path);
    const distanceKm: number = turfLength(lineString, { units: "kilometers" });
    const pathCoords: [number, number][] = route.path.map((c: [number, number]) => [c[1], c[0]]);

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
