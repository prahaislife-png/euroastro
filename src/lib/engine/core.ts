// Chart calculations on top of astronomy-engine (MIT).
// Verified against Swiss Ephemeris in test/engine.test.ts: do not change the
// maths here without re-running `npm test`.
import * as A from "astronomy-engine";

export const PLANETS = [
  "sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto",
] as const;
export type PlanetId = (typeof PLANETS)[number];

export const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
] as const;
export type SignId = (typeof SIGNS)[number];

export const ELEMENTS = ["fire", "earth", "air", "water"] as const;
export type Element = (typeof ELEMENTS)[number];
export const MODES = ["cardinal", "fixed", "mutable"] as const;
export type Mode = (typeof MODES)[number];

const BODY: Record<PlanetId, A.Body> = {
  sun: A.Body.Sun, moon: A.Body.Moon, mercury: A.Body.Mercury, venus: A.Body.Venus, mars: A.Body.Mars,
  jupiter: A.Body.Jupiter, saturn: A.Body.Saturn, uranus: A.Body.Uranus, neptune: A.Body.Neptune,
  pluto: A.Body.Pluto,
};

export const DEG = Math.PI / 180;
export const norm360 = (x: number): number => ((x % 360) + 360) % 360;
/** Signed difference a - b folded into (-180, 180]. */
export const diff180 = (a: number, b: number): number => {
  const d = norm360(a - b);
  return d > 180 ? d - 360 : d;
};

export const signOf = (lon: number): SignId => SIGNS[Math.floor(norm360(lon) / 30)];
export const signIndex = (lon: number): number => Math.floor(norm360(lon) / 30);
export const elementOf = (sign: SignId): Element => ELEMENTS[SIGNS.indexOf(sign) % 4];
export const modeOf = (sign: SignId): Mode => MODES[SIGNS.indexOf(sign) % 3];

export type Position = {
  /** Apparent geocentric ecliptic longitude of date, degrees. */
  lon: number;
  /** Ecliptic latitude, degrees. */
  lat: number;
  /** Right ascension of date, degrees. */
  ra: number;
  /** Declination of date, degrees. */
  dec: number;
};

/** Apparent geocentric position (light-time and aberration corrected, true equinox of date). */
export function position(planet: PlanetId, date: Date | A.AstroTime): Position {
  const time = date instanceof A.AstroTime ? date : A.MakeTime(date);
  const eqj = A.GeoVector(BODY[planet], time, true);
  const ecl = A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(time), eqj));
  const eqd = A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(time), eqj));
  return { lon: norm360(ecl.lon), lat: ecl.lat, ra: norm360(eqd.ra * 15), dec: eqd.dec };
}

export function longitude(planet: PlanetId, date: Date | A.AstroTime): number {
  return position(planet, date).lon;
}

/** Degrees per day; negative means retrograde. */
export function dailyMotion(planet: PlanetId, date: Date): number {
  const h = 3_600_000 * 6;
  const a = longitude(planet, new Date(date.getTime() - h));
  const b = longitude(planet, new Date(date.getTime() + h));
  return diff180(b, a) * 2;
}

export type Angles = {
  asc: number;
  mc: number;
  /** Right ascension of the midheaven, degrees. */
  ramc: number;
  /** True obliquity of the ecliptic, degrees. */
  obliquity: number;
};

export function angles(date: Date, lat: number, lon: number): Angles {
  const time = A.MakeTime(date);
  const eps = A.e_tilt(time).tobl;
  const ramc = norm360(A.SiderealTime(time) * 15 + lon);
  const e = eps * DEG, r = ramc * DEG, p = lat * DEG;
  const mc = norm360(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / DEG);
  const asc = norm360(
    Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(p) * Math.sin(e))) / DEG,
  );
  return { asc, mc, ramc, obliquity: eps };
}

export type Houses = {
  system: "placidus" | "porphyry";
  /** cusps[0] is the 1st house cusp (Ascendant), cusps[9] the 10th (Midheaven). */
  cusps: number[];
};

function placidusCusp(ramc: number, eps: number, lat: number, house: 11 | 12 | 2 | 3): number | null {
  const e = eps * DEG, p = lat * DEG;
  const frac = house === 11 || house === 3 ? 1 / 3 : 2 / 3;
  const upper = house === 11 || house === 12;
  let ra = ramc + (house === 11 ? 30 : house === 12 ? 60 : house === 2 ? 120 : 150);
  let lon = 0;
  for (let i = 0; i < 60; i++) {
    const r = ra * DEG;
    lon = Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e));
    const dec = Math.asin(Math.sin(e) * Math.sin(lon));
    const x = Math.tan(p) * Math.tan(dec);
    if (Math.abs(x) > 1) return null; // circumpolar: Placidus is undefined here
    const ad = Math.asin(x) / DEG;
    const next = upper ? ramc + frac * (90 + ad) : ramc + 180 - frac * (90 - ad);
    if (Math.abs(next - ra) < 1e-9) { ra = next; break; }
    ra = next;
  }
  const r = ra * DEG;
  return norm360(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / DEG);
}

/** Placidus houses; Porphyry inside the polar circles, where Placidus breaks down. */
export function houses(a: Angles, lat: number): Houses {
  const cusps = new Array<number>(12);
  cusps[0] = a.asc;
  cusps[9] = a.mc;
  cusps[6] = norm360(a.asc + 180);
  cusps[3] = norm360(a.mc + 180);
  const c11 = placidusCusp(a.ramc, a.obliquity, lat, 11);
  const c12 = placidusCusp(a.ramc, a.obliquity, lat, 12);
  const c2 = placidusCusp(a.ramc, a.obliquity, lat, 2);
  const c3 = placidusCusp(a.ramc, a.obliquity, lat, 3);
  if (c11 !== null && c12 !== null && c2 !== null && c3 !== null && Math.abs(lat) < 66) {
    cusps[10] = c11; cusps[11] = c12; cusps[1] = c2; cusps[2] = c3;
    cusps[4] = norm360(c11 + 180); cusps[5] = norm360(c12 + 180);
    cusps[7] = norm360(c2 + 180); cusps[8] = norm360(c3 + 180);
    return { system: "placidus", cusps };
  }
  // Porphyry: trisect the quadrants between the angles.
  const q1 = norm360(a.asc - a.mc); // MC -> ASC, houses 10..12
  const q2 = norm360(cusps[3] - a.asc); // ASC -> IC, houses 1..3
  cusps[10] = norm360(a.mc + q1 / 3); cusps[11] = norm360(a.mc + (2 * q1) / 3);
  cusps[1] = norm360(a.asc + q2 / 3); cusps[2] = norm360(a.asc + (2 * q2) / 3);
  cusps[4] = norm360(cusps[10] + 180); cusps[5] = norm360(cusps[11] + 180);
  cusps[7] = norm360(cusps[1] + 180); cusps[8] = norm360(cusps[2] + 180);
  return { system: "porphyry", cusps };
}

/** House number (1..12) of an ecliptic longitude. */
export function houseOf(lon: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const size = norm360(cusps[(i + 1) % 12] - start);
    if (norm360(lon - start) < size) return i + 1;
  }
  return 1;
}

/** Mean lunar node (Meeus), degrees. */
export function meanNode(date: Date): number {
  const time = A.MakeTime(date);
  const T = time.tt / 36525;
  return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441 - (T * T * T * T) / 60616000);
}

/** Greenwich apparent sidereal time, degrees. */
export function gastDeg(date: Date): number {
  return norm360(A.SiderealTime(A.MakeTime(date)) * 15);
}
