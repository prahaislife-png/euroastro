// Astrocartography: where each planet was rising, setting, culminating or
// anti-culminating at the moment of birth ("in mundo" lines).
import { DEG, PLANETS, diff180, gastDeg, norm360, type PlanetId } from "./core";
import type { Chart } from "./chart";

export const LINE_ANGLES = ["asc", "dsc", "mc", "ic"] as const;
export type LineAngle = (typeof LINE_ANGLES)[number];
export const THEMES = ["love", "career", "rest", "growth"] as const;
export type Theme = (typeof THEMES)[number];

/** A line stops mattering beyond this distance. */
export const ORB_KM = 700;
const EARTH_RADIUS_KM = 6371;

export type SubPoint = { planet: PlanetId; lon: number; lat: number };

/** The place on Earth where each planet stood exactly overhead at birth. */
export function subPoints(chart: Chart): SubPoint[] {
  const gast = gastDeg(chart.utc);
  return PLANETS.map((planet) => {
    const p = chart.planets[planet];
    return { planet, lon: diff180(p.ra - gast, 0), lat: p.dec };
  });
}

export type LineHit = {
  planet: PlanetId;
  angle: LineAngle;
  distanceKm: number;
  /** 1 on the line, 0 at the edge of the orb. */
  strength: number;
};

/** Lines within the orb of a place, nearest first. */
export function linesNear(points: SubPoint[], lat: number, lon: number, orbKm = ORB_KM): LineHit[] {
  const hits: LineHit[] = [];
  const phi = lat * DEG;
  for (const sp of points) {
    const ha = diff180(lon, sp.lon) * DEG; // local hour angle of the planet
    const dec = sp.lat * DEG;
    // Meridian lines: distance to the great circle through the poles and the sub-point.
    const meridian = Math.asin(Math.min(1, Math.abs(Math.sin(ha)) * Math.cos(phi))) * EARTH_RADIUS_KM;
    if (meridian <= orbKm) {
      hits.push({ planet: sp.planet, angle: Math.cos(ha) > 0 ? "mc" : "ic", distanceKm: meridian, strength: 1 - meridian / orbKm });
    }
    // Horizon lines: the planet's altitude is the angular distance to its rise/set circle.
    const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha);
    const horizon = Math.abs(Math.asin(Math.max(-1, Math.min(1, sinAlt)))) * EARTH_RADIUS_KM;
    if (horizon <= orbKm) {
      hits.push({ planet: sp.planet, angle: Math.sin(ha) < 0 ? "asc" : "dsc", distanceKm: horizon, strength: 1 - horizon / orbKm });
    }
  }
  return hits.sort((a, b) => a.distanceKm - b.distanceKm);
}

export type LinePath = { planet: PlanetId; angle: LineAngle; points: [number, number][] };

/** Line geometry as [lon, lat] points inside a bounding box, for drawing. */
export function linePaths(
  points: SubPoint[],
  box: { west: number; east: number; south: number; north: number },
  stepDeg = 0.5,
): LinePath[] {
  const paths: LinePath[] = [];
  const inLon = (l: number) => l >= box.west && l <= box.east;
  for (const sp of points) {
    for (const [angle, base] of [["mc", sp.lon], ["ic", sp.lon + 180]] as const) {
      const l = diff180(base, 0);
      if (inLon(l)) paths.push({ planet: sp.planet, angle, points: [[l, box.south], [l, box.north]] });
    }
    const dec = sp.lat * DEG;
    for (const angle of ["asc", "dsc"] as const) {
      let run: [number, number][] = [];
      const flush = () => {
        if (run.length > 1) paths.push({ planet: sp.planet, angle, points: run });
        run = [];
      };
      for (let lat = box.south; lat <= box.north + 1e-9; lat += stepDeg) {
        const x = -Math.tan(lat * DEG) * Math.tan(dec);
        if (Math.abs(x) > 1) { flush(); continue; }
        const h = Math.acos(x) / DEG;
        const l = diff180(sp.lon + (angle === "asc" ? -h : h), 0);
        if (!inLon(l)) { flush(); continue; }
        const prev = run[run.length - 1];
        if (prev && Math.abs(prev[0] - l) > 20) flush();
        run.push([Math.round(l * 100) / 100, Math.round(lat * 100) / 100]);
      }
      flush();
    }
  }
  return paths;
}

// How strongly each planet speaks to each theme, before the angle is considered.
const PLANET_THEMES: Record<PlanetId, Record<Theme, number>> = {
  sun: { love: 0.3, career: 0.8, rest: 0.1, growth: 0.5 },
  moon: { love: 0.4, career: 0, rest: 1, growth: 0.1 },
  mercury: { love: 0.1, career: 0.5, rest: 0, growth: 0.6 },
  venus: { love: 1, career: 0.2, rest: 0.6, growth: 0.1 },
  mars: { love: 0.3, career: 0.6, rest: -0.5, growth: 0.4 },
  jupiter: { love: 0.4, career: 0.7, rest: 0.3, growth: 1 },
  saturn: { love: -0.4, career: 0.6, rest: -0.5, growth: 0.2 },
  uranus: { love: -0.1, career: 0.1, rest: -0.5, growth: 0.7 },
  neptune: { love: 0.4, career: -0.4, rest: 0.6, growth: 0.3 },
  pluto: { love: -0.1, career: 0.3, rest: -0.6, growth: 0.6 },
};
// Each angle turns one theme up: the Midheaven is public life, the IC is home, and so on.
const ANGLE_THEMES: Record<LineAngle, Record<Theme, number>> = {
  asc: { love: 1, career: 1, rest: 0.9, growth: 1.25 },
  dsc: { love: 1.35, career: 0.8, rest: 0.9, growth: 0.9 },
  mc: { love: 0.7, career: 1.35, rest: 0.6, growth: 1 },
  ic: { love: 0.9, career: 0.6, rest: 1.35, growth: 0.9 },
};

export function lineThemeWeight(planet: PlanetId, angle: LineAngle, theme: Theme): number {
  return PLANET_THEMES[planet][theme] * ANGLE_THEMES[angle][theme];
}

/** The theme a line serves best, or null when it mostly challenges. */
export function lineMainTheme(planet: PlanetId, angle: LineAngle): Theme {
  return THEMES.reduce((best, t) =>
    lineThemeWeight(planet, angle, t) > lineThemeWeight(planet, angle, best) ? t : best,
  );
}

/** Every theme a line clearly supports, strongest first (always at least one). */
export function lineThemes(planet: PlanetId, angle: LineAngle): Theme[] {
  const ranked = [...THEMES].sort((a, b) => lineThemeWeight(planet, angle, b) - lineThemeWeight(planet, angle, a));
  const strong = ranked.filter((t) => lineThemeWeight(planet, angle, t) >= 0.4);
  return strong.length ? strong : [ranked[0]];
}

export type ThemeScores = Record<Theme, number>;

/** 0..100 per theme; 50 means no lines either way. */
export function scoreHits(hits: LineHit[]): ThemeScores {
  const out = {} as ThemeScores;
  for (const theme of THEMES) {
    const raw = hits.reduce((sum, h) => sum + lineThemeWeight(h.planet, h.angle, theme) * h.strength, 0);
    out[theme] = Math.round(100 / (1 + Math.exp(-1.6 * raw)));
  }
  return out;
}

export type CityLike = { slug: string; lat: number; lon: number };
export type CityScore<C extends CityLike> = { city: C; hits: LineHit[]; scores: ThemeScores; overall: number };

export function scoreCities<C extends CityLike>(chart: Chart, cities: C[]): CityScore<C>[] {
  const points = subPoints(chart);
  return cities.map((city) => {
    const hits = linesNear(points, city.lat, city.lon);
    const scores = scoreHits(hits);
    const overall = Math.round(THEMES.reduce((s, t) => s + scores[t], 0) / THEMES.length);
    return { city, hits, scores, overall };
  });
}

/** Duo mode: a city is as good as it is for the person it suits less, nudged by the average. */
export function combineScores(a: ThemeScores, b: ThemeScores): ThemeScores {
  const out = {} as ThemeScores;
  for (const t of THEMES) out[t] = Math.round(0.7 * Math.min(a[t], b[t]) + 0.3 * ((a[t] + b[t]) / 2));
  return out;
}

export { norm360 };
