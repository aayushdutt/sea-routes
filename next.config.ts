import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  serverExternalPackages: [
    "searoute-js",
    "geojson-path-finder",
    "tinyqueue",
    "@turf/length",
    "@turf/meta",
    "@turf/helpers",
    "@turf/rhumb-distance",
    "@turf/point-to-line-distance",
  ],
};

export default nextConfig;
