import type { PlanetId } from "@/lib/engine/core";
import type { PointId, AspectId, AspectNature } from "@/lib/engine/chart";

type PointText = {
  name: string;
  glyph: string;
  /** "your ..." phrase naming what the point stands for. */
  stands: string;
};

export const points: Record<PointId, PointText> = {
  sun: { name: "Sun", glyph: "☉", stands: "your sense of self and purpose" },
  moon: { name: "Moon", glyph: "☽", stands: "your feelings and need for safety" },
  mercury: { name: "Mercury", glyph: "☿", stands: "your thinking and way of speaking" },
  venus: { name: "Venus", glyph: "♀", stands: "your way of loving and what you value" },
  mars: { name: "Mars", glyph: "♂", stands: "your drive and how you go after things" },
  jupiter: { name: "Jupiter", glyph: "♃", stands: "your optimism and appetite for growth" },
  saturn: { name: "Saturn", glyph: "♄", stands: "your sense of duty and long-term structure" },
  uranus: { name: "Uranus", glyph: "♅", stands: "your need for freedom and change" },
  neptune: { name: "Neptune", glyph: "♆", stands: "your imagination and ideals" },
  pluto: { name: "Pluto", glyph: "♇", stands: "your capacity for deep change" },
  asc: { name: "Ascendant", glyph: "Asc", stands: "the way you meet the world" },
  mc: { name: "Midheaven", glyph: "MC", stands: "your public role and direction" },
};

export const planetIds = Object.keys(points).filter((k) => k !== "asc" && k !== "mc") as PlanetId[];

export const aspectNames: Record<AspectId, { name: string; verb: string; adj: string; glyph: string }> = {
  conjunction: { name: "conjunction", adj: "conjunct", verb: "joins", glyph: "☌" },
  opposition: { name: "opposition", adj: "opposite", verb: "opposes", glyph: "☍" },
  trine: { name: "trine", adj: "trine", verb: "trines", glyph: "△" },
  square: { name: "square", adj: "square", verb: "squares", glyph: "□" },
  sextile: { name: "sextile", adj: "sextile", verb: "sextiles", glyph: "✶" },
};

/** Natal aspects: {a} and {b} are "your ..." phrases from points[].stands. */
export const natalAspect: Record<AspectNature, string> = {
  conjunction: "{A} and {B} sit together in your chart, so {a} and {b} act as one. You rarely experience one without the other, which gives this part of you unusual force and focus.",
  soft: "{A} and {B} support each other in your chart: {a} flows easily into {b}. This is a talent you may take for granted because it has never cost you effort.",
  hard: "{A} and {B} pull against each other in your chart: {a} has to negotiate with {b}. The friction is real, and it is also where much of your drive and character comes from.",
};
