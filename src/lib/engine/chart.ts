import type { BirthInput } from "../birth";
import { zonedToUtc } from "../time";
import {
  PLANETS, angles, dailyMotion, diff180, elementOf, houseOf, houses, modeOf, position, signOf,
  type Angles, type Element, type Houses, type Mode, type PlanetId, type Position, type SignId,
} from "./core";

export type ChartPlanet = Position & {
  id: PlanetId;
  sign: SignId;
  /** Degrees into the sign, 0..30. */
  degree: number;
  retrograde: boolean;
  /** 1..12, or null when the birth time is unknown. */
  house: number | null;
};

export const ASPECTS = [
  { id: "conjunction", angle: 0, orb: 8 },
  { id: "opposition", angle: 180, orb: 8 },
  { id: "trine", angle: 120, orb: 7 },
  { id: "square", angle: 90, orb: 7 },
  { id: "sextile", angle: 60, orb: 5 },
] as const;
export type AspectId = (typeof ASPECTS)[number]["id"];
export type AspectNature = "conjunction" | "soft" | "hard";
export const natureOf = (a: AspectId): AspectNature =>
  a === "conjunction" ? "conjunction" : a === "trine" || a === "sextile" ? "soft" : "hard";

export type PointId = PlanetId | "asc" | "mc";

export type ChartAspect = {
  a: PointId;
  b: PointId;
  aspect: AspectId;
  /** Distance from exact, degrees. */
  orb: number;
};

export type Chart = {
  utc: Date;
  /** False when the time of birth is unknown: noon is used and angles, houses and the exact Moon are left out. */
  timeKnown: boolean;
  /** True when the Moon changes sign on the birth date, so its sign is uncertain without a time. */
  moonSignUncertain: boolean;
  lat: number;
  lon: number;
  planets: Record<PlanetId, ChartPlanet>;
  angles: Angles | null;
  houses: Houses | null;
  aspects: ChartAspect[];
  elements: Record<Element, number>;
  modes: Record<Mode, number>;
};

export function birthUtc(birth: Pick<BirthInput, "date" | "time" | "tz">): Date {
  const [y, m, d] = birth.date.split("-").map(Number);
  const [hh, mm] = (birth.time ?? "12:00").split(":").map(Number);
  return zonedToUtc(y, m, d, hh, mm, birth.tz);
}

export function findAspect(lonA: number, lonB: number, orbBonus = 0): { aspect: AspectId; orb: number } | null {
  const sep = Math.abs(diff180(lonA, lonB));
  for (const asp of ASPECTS) {
    const orb = Math.abs(sep - asp.angle);
    if (orb <= asp.orb + orbBonus) return { aspect: asp.id, orb };
  }
  return null;
}

const LUMINARIES: PointId[] = ["sun", "moon"];
const SLOW: PointId[] = ["uranus", "neptune", "pluto"];

export function buildChart(birth: BirthInput): Chart {
  const utc = birthUtc(birth);
  const timeKnown = birth.time !== null;
  const ang = timeKnown ? angles(utc, birth.lat, birth.lon) : null;
  const hs = ang ? houses(ang, birth.lat) : null;

  const planets = {} as Record<PlanetId, ChartPlanet>;
  for (const id of PLANETS) {
    const pos = position(id, utc);
    planets[id] = {
      ...pos,
      id,
      sign: signOf(pos.lon),
      degree: pos.lon % 30,
      retrograde: id !== "sun" && id !== "moon" && dailyMotion(id, utc) < 0,
      house: hs ? houseOf(pos.lon, hs.cusps) : null,
    };
  }

  let moonSignUncertain = false;
  if (!timeKnown) {
    const [y, m, d] = birth.date.split("-").map(Number);
    const start = position("moon", zonedToUtc(y, m, d, 0, 0, birth.tz)).lon;
    const end = position("moon", zonedToUtc(y, m, d, 23, 59, birth.tz)).lon;
    moonSignUncertain = signOf(start) !== signOf(end);
  }

  const points: { id: PointId; lon: number }[] = PLANETS.map((id) => ({ id, lon: planets[id].lon }));
  if (ang) points.push({ id: "asc", lon: ang.asc }, { id: "mc", lon: ang.mc });
  const aspects: ChartAspect[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const a = points[i], b = points[j];
      if ((a.id === "asc" && b.id === "mc") || (SLOW.includes(a.id) && SLOW.includes(b.id))) continue;
      if (!timeKnown && (a.id === "moon" || b.id === "moon")) continue;
      const bonus = LUMINARIES.includes(a.id) || LUMINARIES.includes(b.id) ? 2 : 0;
      const found = findAspect(a.lon, b.lon, bonus);
      if (found) aspects.push({ a: a.id, b: b.id, ...found });
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  const elements: Record<Element, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  const modes: Record<Mode, number> = { cardinal: 0, fixed: 0, mutable: 0 };
  const weight = (id: PointId) => (id === "sun" || id === "moon" || id === "asc" ? 2 : SLOW.includes(id) ? 0.5 : 1);
  for (const id of PLANETS) {
    elements[elementOf(planets[id].sign)] += weight(id);
    modes[modeOf(planets[id].sign)] += weight(id);
  }
  if (ang) {
    elements[elementOf(signOf(ang.asc))] += weight("asc");
    modes[modeOf(signOf(ang.asc))] += weight("asc");
  }

  return { utc, timeKnown, moonSignUncertain, lat: birth.lat, lon: birth.lon, planets, angles: ang, houses: hs, aspects, elements, modes };
}

export function risingSign(chart: Chart): SignId | null {
  return chart.angles ? signOf(chart.angles.asc) : null;
}

export function dominant<T extends string>(counts: Record<T, number>): T {
  return (Object.keys(counts) as T[]).reduce((best, k) => (counts[k] > counts[best] ? k : best));
}
