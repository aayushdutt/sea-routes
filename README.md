# Sea Routes

Find the shortest navigable sea route between any two places on Earth, drawn on a 3D globe.

Routes follow real maritime shipping lanes — not straight lines across the ocean. The path from Rotterdam to Singapore bends through the Red Sea and Strait of Malacca because that's where the lanes are, the same way a road trip follows highways rather than fields.

## Usage

**Search** — type any city, port, or place in the origin and destination fields.

**Click the globe** — click anywhere on the ocean or coast to place a point directly. The app reverse-geocodes the coordinate into a place name.

**Swap** — flip origin and destination without retyping.

**Speed slider** — adjust vessel speed (5–40 knots) to see how transit time changes in real time.

## Canal comparison

When a route passes through the Suez Canal, Panama Canal, or Kiel Canal, the app automatically calculates the long-way-around alternative and shows both routes simultaneously:

- **Suez** vs Cape of Good Hope (~6,500 km difference Rotterdam → Singapore)
- **Panama** vs Cape Horn (~6,000 km difference New York → Los Angeles by sea)
- **Kiel** vs Around Denmark

This makes it easy to see why canal closures matter to global shipping.

## Running locally

```bash
pnpm install
pnpm dev
```

No API keys required.
