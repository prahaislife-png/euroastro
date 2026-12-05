// Relocation reading: how strongly a chart and one year point to moving abroad.
// Uses the traditional significators: the 9th house (foreign lands), the 4th
// house and the Moon (home), the 12th house (far from birth), the angles, and
// the slow planets crossing them.
import { PLANETS, signOf, type PlanetId, type SignId } from "./core";
import { natureOf, type AspectId, type Chart, type PointId } from "./chart";
import { linesNear, scoreHits, subPoints, type LineHit, type ThemeScores } from "./lines";
import { REPORT_YEAR, monthlyPlacement, yearLunations, yearRetrogrades, yearTransits, type TransitPlanet } from "./transits";

export const EU_COUNTRIES = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" "),
);

const RULER: Record<SignId, PlanetId> = {
  aries: "mars", taurus: "venus", gemini: "mercury", cancer: "moon", leo: "sun", virgo: "mercury",
  libra: "venus", scorpio: "mars", sagittarius: "jupiter", capricorn: "saturn", aquarius: "saturn", pisces: "jupiter",
};

export type MoveFactor =
  | { key: "ninth" | "twelfth"; points: number; planets: PlanetId[] }
  | { key: "rulerAbroad"; points: number; house: number }
  | { key: "ninthRuler" | "moonUranus" | "moonJupiter" | "uranus4"; points: number }
  | { key: "wanderSign"; points: number; who: PointId[] }
  | { key: "jupiter9" | "jupiter4" | "saturn4" | "saturn9"; points: number; fromMonth: number; toMonth: number }
  | { key: "transitMoon"; points: number; transit: TransitPlanet; aspect: AspectId; exact: Date[] }
  | { key: "transitAngle"; points: number; transit: TransitPlanet; aspect: AspectId; angle: "asc" | "mc"; exact: Date[] }
  | { key: "eclipse"; points: number; kind: "new" | "full"; date: Date; house: number };

export type MonthStatus = "go" | "steady" | "wait";
export type MoveBand = "quiet" | "possible" | "open" | "strong";

export type MoveResult = {
  timeKnown: boolean;
  score: number;
  band: MoveBand;
  natal: MoveFactor[];
  year: MoveFactor[];
  /** One entry per calendar month of the year. */
  months: { status: MonthStatus; reasons: MoveFactor[] }[];
  /** Runs of consecutive "go" months, as month indexes. */
  windows: { from: number; to: number }[];
};

const cap = (n: number, max: number) => Math.min(n, max);

export function moveReading(chart: Chart, year = REPORT_YEAR): MoveResult {
  const natal: MoveFactor[] = [];
  const yearF: MoveFactor[] = [];
  const monthPoints = new Array<number>(12).fill(0);
  const monthReasons: MoveFactor[][] = Array.from({ length: 12 }, () => []);
  const mark = (f: MoveFactor, months: number[], pts: number) => {
    for (const m of months) { monthPoints[m] += pts; if (!monthReasons[m].includes(f)) monthReasons[m].push(f); }
  };

  // What the person was born with
  const sag: PointId[] = [];
  if (chart.planets.sun.sign === "sagittarius") sag.push("sun");
  if (chart.houses) {
    const cusps = chart.houses.cusps;
    const inHouse = (h: number) => PLANETS.filter((p) => chart.planets[p].house === h);
    const ninth = inHouse(9), twelfth = inHouse(12);
    if (ninth.length) natal.push({ key: "ninth", planets: ninth, points: cap(ninth.reduce((s, p) => s + (["sun", "moon", "jupiter"].includes(p) ? 8 : 6), 0), 18) });
    if (twelfth.length) natal.push({ key: "twelfth", planets: twelfth, points: cap(twelfth.length * 3, 8) });
    const homeRuler = chart.planets[RULER[signOf(cusps[3])]].house!;
    if (homeRuler === 9 || homeRuler === 12) natal.push({ key: "rulerAbroad", house: homeRuler, points: 8 });
    const travelRuler = chart.planets[RULER[signOf(cusps[8])]].house!;
    if ([1, 4, 10].includes(travelRuler)) natal.push({ key: "ninthRuler", points: 6 });
    if (chart.planets.moon.sign === "sagittarius") sag.push("moon");
    if (signOf(chart.angles!.asc) === "sagittarius") sag.push("asc");
    if (chart.aspects.some((a) => [a.a, a.b].includes("moon") && [a.a, a.b].includes("uranus"))) natal.push({ key: "moonUranus", points: 5 });
    if (chart.aspects.some((a) => [a.a, a.b].includes("moon") && [a.a, a.b].includes("jupiter"))) natal.push({ key: "moonJupiter", points: 4 });
  }
  if (sag.length) natal.push({ key: "wanderSign", who: sag, points: cap(sag.length * 4, 8) });

  // What the year adds
  if (chart.houses) {
    const span = (planet: "jupiter" | "saturn", house: number) => {
      const months = monthlyPlacement(chart, planet, year).map((x, i) => (x.house === house ? i : -1)).filter((i) => i >= 0);
      return months.length ? { months, fromMonth: months[0], toMonth: months[months.length - 1] } : null;
    };
    const j9 = span("jupiter", 9), j4 = span("jupiter", 4), s4 = span("saturn", 4), s9 = span("saturn", 9);
    if (j9) { const f: MoveFactor = { key: "jupiter9", fromMonth: j9.fromMonth, toMonth: j9.toMonth, points: cap(j9.months.length * 2, 14) }; yearF.push(f); mark(f, j9.months, 2); }
    if (j4) { const f: MoveFactor = { key: "jupiter4", fromMonth: j4.fromMonth, toMonth: j4.toMonth, points: cap(j4.months.length * 1.5, 10) }; yearF.push(f); mark(f, j4.months, 1.5); }
    if (s4) { const f: MoveFactor = { key: "saturn4", fromMonth: s4.fromMonth, toMonth: s4.toMonth, points: cap(s4.months.length, 8) }; yearF.push(f); mark(f, s4.months, 1); }
    if (s9) { const f: MoveFactor = { key: "saturn9", fromMonth: s9.fromMonth, toMonth: s9.toMonth, points: cap(s9.months.length * 0.7, 6) }; yearF.push(f); mark(f, s9.months, 0.6); }
    if (monthlyPlacement(chart, "uranus", year)[5].house === 4) yearF.push({ key: "uranus4", points: 6 });

    for (const hit of yearTransits(chart, year)) {
      if (hit.exact.length === 0 && hit.closest > 0.75) continue;
      const hard = natureOf(hit.aspect) !== "soft";
      const months = [...new Set([...hit.exact.map((d) => d.getUTCMonth()), ...hit.windows.flatMap((w) => [w.from.getUTCMonth(), w.to.getUTCMonth()])])];
      if (hit.natal === "moon") {
        const pts = hit.transit === "neptune" ? 4 : hard ? 9 : 6;
        const f: MoveFactor = { key: "transitMoon", transit: hit.transit, aspect: hit.aspect, exact: hit.exact, points: pts };
        yearF.push(f); mark(f, months, hit.transit === "jupiter" || hit.transit === "uranus" ? 2 : 1.2);
      } else if ((hit.natal === "asc" || hit.natal === "mc") && hit.transit !== "neptune" && (hit.aspect === "conjunction" || hit.aspect === "opposition" || hit.aspect === "square")) {
        const f: MoveFactor = { key: "transitAngle", transit: hit.transit, aspect: hit.aspect, angle: hit.natal, exact: hit.exact, points: 8 };
        yearF.push(f); mark(f, months, hit.transit === "jupiter" || hit.transit === "uranus" ? 2 : 1.2);
      }
    }
    let eclipsePoints = 0;
    for (const l of yearLunations(chart, year)) {
      if (!l.eclipse || !l.house || ![1, 4, 9, 10].includes(l.house) || eclipsePoints >= 8) continue;
      eclipsePoints += 4;
      const f: MoveFactor = { key: "eclipse", kind: l.kind, date: l.date, house: l.house, points: 4 };
      yearF.push(f); mark(f, [l.date.getUTCMonth()], 1);
    }
  }

  // Mercury retrograde: a time to review papers, not to file them.
  const retroDays = new Array<number>(12).fill(0);
  for (const r of yearRetrogrades(chart, year).filter((x) => x.planet === "mercury")) {
    for (let t = r.from.getTime(); t <= r.to.getTime(); t += 86_400_000) {
      const d = new Date(t);
      if (d.getUTCFullYear() === year) retroDays[d.getUTCMonth()]++;
    }
  }
  const months = monthPoints.map((pts, i) => ({
    status: (retroDays[i] >= 14 ? "wait" : pts >= 2 ? "go" : "steady") as MonthStatus,
    reasons: monthReasons[i],
  }));
  const windows: { from: number; to: number }[] = [];
  months.forEach((m, i) => {
    if (m.status !== "go") return;
    const last = windows[windows.length - 1];
    if (last && last.to === i - 1) last.to = i; else windows.push({ from: i, to: i });
  });

  natal.sort((a, b) => b.points - a.points);
  yearF.sort((a, b) => b.points - a.points);
  const score = Math.round(Math.min(100, cap(natal.reduce((s, f) => s + f.points, 0), 40) + cap(yearF.reduce((s, f) => s + f.points, 0), 60)));
  const band: MoveBand = score >= 70 ? "strong" : score >= 50 ? "open" : score >= 30 ? "possible" : "quiet";
  return { timeKnown: chart.timeKnown, score, band, natal, year: yearF, months, windows };
}

export type MoveCity<C> = { city: C; hits: LineHit[]; scores: ThemeScores; fit: number };

/** EU cities ranked for settling: work first, then home, then a new start. */
export function moveCities<C extends { country: string; lat: number; lon: number }>(chart: Chart, cities: C[]): MoveCity<C>[] {
  if (!chart.timeKnown) return [];
  const points = subPoints(chart);
  return cities.filter((c) => EU_COUNTRIES.has(c.country)).map((city) => {
    const hits = linesNear(points, city.lat, city.lon);
    const scores = scoreHits(hits);
    return { city, hits, scores, fit: Math.round(0.4 * scores.career + 0.35 * scores.rest + 0.25 * scores.growth) };
  }).sort((a, b) => b.fit - a.fit);
}

