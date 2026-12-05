// Couple comparison: aspects between two charts, scored by theme.
import { PLANETS, elementOf, type Element, type PlanetId } from "./core";
import { findAspect, type AspectId, type Chart, type PointId } from "./chart";

export const COUPLE_THEMES = ["spark", "closeness", "talk", "staying", "edge"] as const;
export type CoupleTheme = (typeof COUPLE_THEMES)[number];

export type SynastryAspect = {
  /** Point in the first chart. */
  a: PointId;
  /** Point in the second chart. */
  b: PointId;
  aspect: AspectId;
  orb: number;
  theme: CoupleTheme;
  /** Signed contribution to the theme score. */
  value: number;
};

type PairRule = { theme: CoupleTheme; weight: number };
const key = (x: PointId, y: PointId) => [x, y].sort().join("-");
const RULES = new Map<string, PairRule[]>();
function rule(x: PointId, y: PointId, theme: CoupleTheme, weight: number) {
  const k = key(x, y);
  RULES.set(k, [...(RULES.get(k) ?? []), { theme, weight }]);
}
// Spark: attraction and chemistry.
rule("venus", "mars", "spark", 1); rule("sun", "venus", "spark", 0.7); rule("sun", "mars", "spark", 0.6);
rule("mars", "mars", "spark", 0.5); rule("venus", "pluto", "spark", 0.6); rule("mars", "pluto", "spark", 0.5);
rule("moon", "mars", "spark", 0.5); rule("venus", "uranus", "spark", 0.4); rule("asc", "venus", "spark", 0.6);
rule("asc", "mars", "spark", 0.5);
// Closeness: feeling at home with each other.
rule("moon", "moon", "closeness", 1); rule("sun", "moon", "closeness", 1); rule("moon", "venus", "closeness", 0.8);
rule("moon", "jupiter", "closeness", 0.5); rule("moon", "neptune", "closeness", 0.4); rule("asc", "moon", "closeness", 0.6);
rule("venus", "venus", "closeness", 0.6); rule("sun", "sun", "closeness", 0.5); rule("asc", "sun", "closeness", 0.5);
// Talk: how you think and speak together.
rule("mercury", "mercury", "talk", 1); rule("mercury", "moon", "talk", 0.6); rule("mercury", "sun", "talk", 0.6);
rule("mercury", "venus", "talk", 0.5); rule("mercury", "jupiter", "talk", 0.5); rule("mercury", "mars", "talk", 0.5);
rule("mercury", "saturn", "talk", 0.4); rule("mercury", "uranus", "talk", 0.4);
// Staying: commitment and endurance.
rule("saturn", "sun", "staying", 0.8); rule("saturn", "moon", "staying", 0.8); rule("saturn", "venus", "staying", 0.8);
rule("saturn", "mars", "staying", 0.5); rule("saturn", "asc", "staying", 0.5); rule("jupiter", "sun", "staying", 0.4);
rule("jupiter", "venus", "staying", 0.4);

const SPARK_VALUE: Record<AspectId, number> = { conjunction: 1, opposition: 0.9, trine: 0.8, square: 0.7, sextile: 0.6 };
const HARMONY_VALUE: Record<AspectId, number> = { conjunction: 1, trine: 1, sextile: 0.7, opposition: 0.2, square: -0.4 };
const STAYING_VALUE: Record<AspectId, number> = { conjunction: 0.8, trine: 1, sextile: 0.7, opposition: 0.2, square: -0.3 };

const EDGE_PLANETS: PointId[] = ["mars", "saturn", "uranus", "pluto"];
const PERSONAL: PointId[] = ["sun", "moon", "mercury", "venus", "mars", "asc"];

export type Synastry = {
  aspects: SynastryAspect[];
  /** 0..100 per theme. For "edge", higher means more friction to work with. */
  scores: Record<CoupleTheme, number>;
  elements: { a: Element; b: Element };
};

function points(chart: Chart): { id: PointId; lon: number }[] {
  const pts: { id: PointId; lon: number }[] = PLANETS.filter((p) => chart.timeKnown || p !== "moon").map((id: PlanetId) => ({
    id, lon: chart.planets[id].lon,
  }));
  if (chart.angles) pts.push({ id: "asc", lon: chart.angles.asc });
  return pts;
}

export function synastry(a: Chart, b: Chart): Synastry {
  const aspects: SynastryAspect[] = [];
  for (const pa of points(a)) {
    for (const pb of points(b)) {
      const found = findAspect(pa.lon, pb.lon, pa.id === "sun" || pa.id === "moon" || pb.id === "sun" || pb.id === "moon" ? 0 : -1);
      if (!found || found.orb > 7) continue;
      const closeness = 1 - found.orb / 9;
      for (const r of RULES.get(key(pa.id, pb.id)) ?? []) {
        const table = r.theme === "spark" ? SPARK_VALUE : r.theme === "staying" ? STAYING_VALUE : HARMONY_VALUE;
        aspects.push({ a: pa.id, b: pb.id, ...found, theme: r.theme, value: r.weight * table[found.aspect] * closeness });
      }
      const hard = found.aspect === "square" || found.aspect === "opposition";
      const edgy =
        (EDGE_PLANETS.includes(pa.id) && PERSONAL.includes(pb.id)) || (EDGE_PLANETS.includes(pb.id) && PERSONAL.includes(pa.id));
      if (hard && edgy && key(pa.id, pb.id) !== "mars-venus") {
        aspects.push({ a: pa.id, b: pb.id, ...found, theme: "edge", value: 0.8 * closeness });
      }
    }
  }
  aspects.sort((x, y) => Math.abs(y.value) - Math.abs(x.value));
  const scores = {} as Record<CoupleTheme, number>;
  for (const theme of COUPLE_THEMES) {
    const raw = aspects.filter((s) => s.theme === theme).reduce((sum, s) => sum + s.value, 0);
    scores[theme] = theme === "edge"
      ? Math.round(100 * (1 - Math.exp(-0.55 * raw)))
      : Math.round(100 / (1 + Math.exp(-1.1 * (raw - 0.9))));
  }
  return { aspects, scores, elements: { a: elementOf(a.planets.sun.sign), b: elementOf(b.planets.sun.sign) } };
}
