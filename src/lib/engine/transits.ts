// The sky of one calendar year against a birth chart: slow-planet transits,
// new and full moons, eclipses, retrograde periods and sign changes.
import * as A from "astronomy-engine";
import { diff180, houseOf, longitude, norm360, signOf, type PlanetId, type SignId } from "./core";
import { ASPECTS, type AspectId, type Chart, type PointId } from "./chart";

export const REPORT_YEAR = 2027;

export const TRANSIT_PLANETS = ["jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
export type TransitPlanet = (typeof TRANSIT_PLANETS)[number];
const TABLE_PLANETS: PlanetId[] = [...TRANSIT_PLANETS, "mercury", "venus", "mars"];

const DAY = 86_400_000;
/** A transit counts as active while it is within this many degrees of exact. */
export const TRANSIT_ORB = 1.5;

type SkyTable = { start: number; days: number; lon: Record<string, Float64Array> };
const tables = new Map<number, SkyTable>();

/** Daily longitudes at 00:00 UTC from 31 December of the previous year to 2 January of the next. */
function skyTable(year: number): SkyTable {
  let t = tables.get(year);
  if (t) return t;
  const start = Date.UTC(year - 1, 11, 31);
  const days = Math.round((Date.UTC(year + 1, 0, 2) - start) / DAY) + 1;
  const lon: Record<string, Float64Array> = {};
  for (const p of TABLE_PLANETS) {
    const arr = new Float64Array(days);
    for (let i = 0; i < days; i++) arr[i] = longitude(p, new Date(start + i * DAY));
    lon[p] = arr;
  }
  t = { start, days, lon };
  tables.set(year, t);
  return t;
}

export type TransitHit = {
  transit: TransitPlanet;
  natal: PointId;
  aspect: AspectId;
  /** Moments of exactness inside the year. */
  exact: Date[];
  /** Stretches inside the year when the transit is within orb. */
  windows: { from: Date; to: Date }[];
  /** Smallest distance from exact reached during the year, degrees. */
  closest: number;
  closestDate: Date;
  /** Relative importance, higher first. */
  weight: number;
};

const W_TRANSIT: Record<TransitPlanet, number> = { pluto: 5, neptune: 4.4, uranus: 4.6, saturn: 4.2, jupiter: 3.2 };
const W_NATAL: Partial<Record<PointId, number>> = {
  sun: 5, moon: 4.8, asc: 4.4, mc: 4, venus: 3.6, mars: 3.5, mercury: 3.2,
  jupiter: 3, saturn: 3.4, uranus: 3, neptune: 2.6, pluto: 2.6,
};
const W_ASPECT: Record<AspectId, number> = { conjunction: 1, opposition: 0.9, square: 0.85, trine: 0.7, sextile: 0.5 };

function natalPoints(chart: Chart): { id: PointId; lon: number }[] {
  const pts: { id: PointId; lon: number }[] = [
    { id: "sun", lon: chart.planets.sun.lon },
    { id: "mercury", lon: chart.planets.mercury.lon },
    { id: "venus", lon: chart.planets.venus.lon },
    { id: "mars", lon: chart.planets.mars.lon },
  ];
  // Without a birth time the Moon can be several degrees off, so it is left out.
  if (chart.timeKnown) {
    pts.push({ id: "moon", lon: chart.planets.moon.lon });
    pts.push({ id: "asc", lon: chart.angles!.asc }, { id: "mc", lon: chart.angles!.mc });
  }
  return pts;
}

export function yearTransits(chart: Chart, year = REPORT_YEAR): TransitHit[] {
  const sky = skyTable(year);
  const yearStart = Date.UTC(year, 0, 1), yearEnd = Date.UTC(year + 1, 0, 1);
  const hits: TransitHit[] = [];
  const points = natalPoints(chart);

  for (const transit of TRANSIT_PLANETS) {
    const lon = sky.lon[transit];
    // Personal points, plus the planet's own natal place (returns and cycle aspects).
    const targets = [...points, { id: transit as PointId, lon: chart.planets[transit].lon }];
    for (const natal of targets) {
      for (const asp of ASPECTS) {
        const offsets = asp.angle === 0 || asp.angle === 180 ? [asp.angle] : [asp.angle, -asp.angle];
        const hit: TransitHit = {
          transit, natal: natal.id, aspect: asp.id, exact: [], windows: [], closest: 99, closestDate: new Date(yearStart),
          weight: 0,
        };
        for (const off of offsets) {
          const target = norm360(natal.lon + off);
          let windowStart: number | null = null;
          for (let i = 0; i < sky.days; i++) {
            const t = sky.start + i * DAY;
            const d = diff180(lon[i], target);
            const inYear = t >= yearStart && t < yearEnd;
            if (inYear && Math.abs(d) < hit.closest) { hit.closest = Math.abs(d); hit.closestDate = new Date(t); }
            if (Math.abs(d) <= TRANSIT_ORB) {
              if (windowStart === null) windowStart = t;
            } else if (windowStart !== null) {
              pushWindow(hit, windowStart, t, yearStart, yearEnd);
              windowStart = null;
            }
            if (i > 0) {
              const prev = diff180(lon[i - 1], target);
              if (Math.abs(prev) < 5 && Math.abs(d) < 5 && prev !== 0 && Math.sign(prev) !== Math.sign(d)) {
                const when = t - DAY + (Math.abs(prev) / (Math.abs(prev) + Math.abs(d))) * DAY;
                if (when >= yearStart && when < yearEnd) { hit.exact.push(new Date(when)); hit.closest = 0; hit.closestDate = new Date(when); }
              }
            }
          }
          if (windowStart !== null) pushWindow(hit, windowStart, sky.start + sky.days * DAY, yearStart, yearEnd);
        }
        if (hit.windows.length === 0) continue;
        hit.exact.sort((a, b) => a.getTime() - b.getTime());
        hit.windows.sort((a, b) => a.from.getTime() - b.from.getTime());
        const closeness = hit.exact.length > 0 ? 1 : 1 - hit.closest / (TRANSIT_ORB * 2);
        hit.weight = W_TRANSIT[transit] * (W_NATAL[natal.id] ?? 2) * W_ASPECT[asp.id] * closeness;
        hits.push(hit);
      }
    }
  }
  return hits.sort((a, b) => b.weight - a.weight);
}

function pushWindow(hit: TransitHit, from: number, to: number, yearStart: number, yearEnd: number): void {
  const a = Math.max(from, yearStart), b = Math.min(to, yearEnd - 1);
  if (b > a) hit.windows.push({ from: new Date(a), to: new Date(b) });
}

export type Lunation = {
  kind: "new" | "full";
  date: Date;
  lon: number;
  sign: SignId;
  eclipse: boolean;
  /** Natal house the lunation falls in, when the birth time is known. */
  house: number | null;
  /** Natal planets within 4 degrees of the lunation. */
  touches: PointId[];
};

const eclipseCache = new Map<number, number[]>();
function eclipseTimes(year: number): number[] {
  let list = eclipseCache.get(year);
  if (list) return list;
  list = [];
  const end = Date.UTC(year + 1, 0, 2);
  let s = A.SearchGlobalSolarEclipse(new Date(Date.UTC(year - 1, 11, 20)));
  while (s.peak.date.getTime() < end) { list.push(s.peak.date.getTime()); s = A.NextGlobalSolarEclipse(s.peak); }
  let l = A.SearchLunarEclipse(new Date(Date.UTC(year - 1, 11, 20)));
  while (l.peak.date.getTime() < end) {
    if (l.kind !== A.EclipseKind.Penumbral || l.obscuration > 0) list.push(l.peak.date.getTime());
    l = A.NextLunarEclipse(l.peak);
  }
  eclipseCache.set(year, list);
  return list;
}

const lunationCache = new Map<number, { kind: "new" | "full"; date: Date; lon: number }[]>();
function rawLunations(year: number) {
  let list = lunationCache.get(year);
  if (list) return list;
  list = [];
  const end = Date.UTC(year + 1, 0, 1);
  for (const [kind, phase] of [["new", 0], ["full", 180]] as const) {
    let cursor = new Date(Date.UTC(year - 1, 11, 25));
    for (;;) {
      const found = A.SearchMoonPhase(phase, cursor, 40);
      if (!found || found.date.getTime() >= end) break;
      if (found.date.getTime() >= Date.UTC(year, 0, 1)) {
        list.push({ kind, date: found.date, lon: longitude(kind === "new" ? "sun" : "moon", found.date) });
      }
      cursor = new Date(found.date.getTime() + 20 * DAY);
    }
  }
  list.sort((a, b) => a.date.getTime() - b.date.getTime());
  lunationCache.set(year, list);
  return list;
}

export function yearLunations(chart: Chart, year = REPORT_YEAR): Lunation[] {
  const eclipses = eclipseTimes(year);
  const points = natalPoints(chart);
  return rawLunations(year).map((l) => ({
    ...l,
    sign: signOf(l.lon),
    eclipse: eclipses.some((e) => Math.abs(e - l.date.getTime()) < 1.5 * DAY),
    house: chart.houses ? houseOf(l.lon, chart.houses.cusps) : null,
    touches: points.filter((p) => Math.abs(diff180(p.lon, l.lon)) <= 4).map((p) => p.id),
  }));
}

export type Retrograde = { planet: "mercury" | "venus" | "mars"; from: Date; to: Date; sign: SignId; house: number | null };

export function yearRetrogrades(chart: Chart, year = REPORT_YEAR): Retrograde[] {
  const sky = skyTable(year);
  const out: Retrograde[] = [];
  for (const planet of ["mercury", "venus", "mars"] as const) {
    const lon = sky.lon[planet];
    let from: number | null = null;
    for (let i = 1; i < sky.days; i++) {
      const retro = diff180(lon[i], lon[i - 1]) < 0;
      const t = sky.start + i * DAY;
      if (retro && from === null) from = t - DAY;
      if (!retro && from !== null) {
        const mid = lon[Math.round(((from - sky.start) / DAY + i) / 2)];
        out.push({ planet, from: new Date(from), to: new Date(t - DAY), sign: signOf(mid), house: chart.houses ? houseOf(mid, chart.houses.cusps) : null });
        from = null;
      }
    }
    if (from !== null) {
      const mid = lon[sky.days - 1];
      out.push({ planet, from: new Date(from), to: new Date(sky.start + (sky.days - 1) * DAY), sign: signOf(mid), house: chart.houses ? houseOf(mid, chart.houses.cusps) : null });
    }
  }
  const ys = Date.UTC(year, 0, 1), ye = Date.UTC(year + 1, 0, 1);
  return out.filter((r) => r.to.getTime() >= ys && r.from.getTime() < ye).sort((a, b) => a.from.getTime() - b.from.getTime());
}

export type Ingress = { planet: TransitPlanet; date: Date; sign: SignId };

/** Sign changes of the slow planets during the year. */
export function yearIngresses(year = REPORT_YEAR): Ingress[] {
  const sky = skyTable(year);
  const out: Ingress[] = [];
  const ys = Date.UTC(year, 0, 1), ye = Date.UTC(year + 1, 0, 1);
  for (const planet of TRANSIT_PLANETS) {
    const lon = sky.lon[planet];
    for (let i = 1; i < sky.days; i++) {
      const t = sky.start + i * DAY;
      if (signOf(lon[i]) !== signOf(lon[i - 1]) && t >= ys && t < ye) out.push({ planet, date: new Date(t), sign: signOf(lon[i]) });
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Sign and natal house of a slow planet at the middle of each month (index 0 = January). */
export function monthlyPlacement(chart: Chart, planet: TransitPlanet, year = REPORT_YEAR): { sign: SignId; house: number | null }[] {
  const sky = skyTable(year);
  return Array.from({ length: 12 }, (_, m) => {
    const i = Math.round((Date.UTC(year, m, 15) - sky.start) / DAY);
    const l = sky.lon[planet][i];
    return { sign: signOf(l), house: chart.houses ? houseOf(l, chart.houses.cusps) : null };
  });
}
