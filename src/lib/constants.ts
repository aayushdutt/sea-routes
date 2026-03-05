export const DEFAULT_SPEED_KNOTS = 20;
export const SPEED_MIN_KNOTS = 5;
export const SPEED_MAX_KNOTS = 40;

export const COLORS = {
  origin: "#06b6d4", // cyan-500
  destination: "#f97316", // orange-500
  route: "#22d3ee", // cyan-400
  altRoute: "#f59e0b", // amber-400
} as const;

export const GLOBE = {
  autoRotateSpeed: 0.3,
  pointRadius: 0.6,
  pointAltitude: 0.01,
  atmosphereColor: "#1e90ff",
  atmosphereAltitude: 0.2,
  pathStroke: 1.5,
  pathDashLength: 0.01,
  pathDashGap: 0.008,
  pathDashAnimateTime: 15000,
  altPathDashAnimateTime: 20000,
} as const;
