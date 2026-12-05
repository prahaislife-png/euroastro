// Shapes of the free (unpaid) calculations sent to the browser. None of them
// contains report text: paid content is only ever produced after payment.
import type { LineAngle, Theme } from "./engine/lines";
import type { PlanetId, SignId } from "./engine/core";

export type BirthData = {
  name: string;
  date: string;
  time: string | null;
  place: string;
  lat: number;
  lon: number;
  tz: string;
};

export type SignTile = { sign: SignId; name: string; glyph: string; text: string };

export type FreeChart = {
  timeKnown: boolean;
  sun: SignTile;
  moon: SignTile | null;
  rising: SignTile | null;
  wheel: string;
  planets: { id: PlanetId; name: string; glyph: string; sign: string; signGlyph: string; degree: string; house: number | null; retrograde: boolean }[];
};

export type Teaser2027 = {
  timeKnown: boolean;
  sun: SignTile;
  moon: SignTile | null;
  headline: { title: string; dates: string[] } | null;
};

export type TeaserCouple = {
  a: { sun: SignTile; moon: SignTile | null };
  b: { sun: SignTile; moon: SignTile | null };
  strongest: string;
};

export type FreeLine = {
  key: string;
  planet: PlanetId;
  planetName: string;
  glyph: string;
  angle: LineAngle;
  angleName: string;
  color: string;
  theme: Theme;
  /** SVG path data in map coordinates. */
  d: string;
  label: [number, number];
};

export type FreeCity = {
  slug: string;
  name: string;
  x: number;
  y: number;
  /** Lines within the orb: [line key, km]. */
  hits: [string, number][];
};

export type FreeMap = { lines: FreeLine[]; cities: FreeCity[] };
export type FreeDuo = { a: FreeMap; b: FreeMap; best: Record<Theme, { slug: string; name: string }[]> };
