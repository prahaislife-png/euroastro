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
  /** Plain-language summary and one thing to do about it. */
  meaning: string[];
  todo: string;
};

export type Teaser2027 = {
  timeKnown: boolean;
  sun: SignTile;
  moon: SignTile | null;
  headline: { title: string; dates: string[]; transit: PlanetId; natal: PlanetId | "asc" | "mc"; aspect: string; meaning: string } | null;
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
  /** Themes this line speaks to, strongest first. */
  themes: Theme[];
  /** One-line reading and how to use the line. */
  meaning: string;
  use: string;
  /** SVG path data in map coordinates. */
  d: string;
  label: [number, number];
};

export type FreeCity = {
  slug: string;
  name: string;
  x: number;
  y: number;
  /** Label priority: 2 = always on wide screens, 1 = when zoomed in a little, 0 = when zoomed in close. */
  rank: 0 | 1 | 2;
  /** Lines within the orb: [line key, km]. */
  hits: [string, number][];
  /** Themes this city is clearly good for, and whether its strongest line is a demanding one. */
  good: Theme[];
  hard: boolean;
};

export type CityReading = {
  timeKnown: boolean;
  hits: { key: string; id: PlanetId; planet: string; glyph: string; color: string; angle: string; km: number; text: string; frame: string }[];
};

export type FreeMap = { lines: FreeLine[]; cities: FreeCity[] };
/** For each person: the nearby lines for this theme, and what the strongest one means there. */
export type DuoSide = { lines: string[]; meaning: string } | null;
export type DuoCity = { slug: string; name: string; a: DuoSide; b: DuoSide };
export type FreeDuo = { a: FreeMap; b: FreeMap; best: Record<Theme, DuoCity[]>; top: { slug: string; name: string; themes: Theme[] } | null };
export type { MoveView, MoveCityView } from "./move";
