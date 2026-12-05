// Turns the relocation calculation into sentences. Shared by the free result
// and the paid "Move to Europe 2027" report.
import { getContent } from "@/content";
import type { Locale } from "@/i18n/config";
import type { BirthInput } from "./birth";
import { CITIES, countryName, type City } from "./cities";
import { buildChart, type Chart } from "./engine/chart";
import { EU_COUNTRIES, moveCities, moveReading, type MoveCity, type MoveFactor, type MoveResult } from "./engine/move";
import { lineThemeWeight, type LineHit, type Theme } from "./engine/lines";
import { fmtDay, joinList, ordinalHouse } from "./reports/html";

const fillPlain = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => (k in v ? String(v[k]) : ""));

export const euCityCount = () => CITIES.filter((c) => EU_COUNTRIES.has(c.country)).length;

/** One plain sentence for a factor. */
export function factorText(f: MoveFactor, _chart: Chart, locale: Locale): string {
  const c = getContent(locale), t = c.move.factors, months = c.year.monthNames;
  const when = (from: number, to: number) =>
    from === 0 && to === 11 ? t.allYear : from === to ? fillPlain(t.inMonth, { month: months[from] }) : fillPlain(t.months, { from: months[from], to: months[to] });
  switch (f.key) {
    case "ninth":
    case "twelfth":
      return fillPlain(t[f.key], { planets: joinList(f.planets.map((p) => c.points[p].name), locale) });
    case "rulerAbroad":
      return fillPlain(t.rulerAbroad, { house: `${ordinalHouse(f.house)} house` });
    case "ninthRuler": return t.ninthRuler;
    case "moonUranus": return t.moonUranus;
    case "moonJupiter": return t.moonJupiter;
    case "uranus4": return t.uranus4;
    case "wanderSign":
      return fillPlain(t.wanderSign, { points: joinList(f.who.map((p) => c.points[p].name), locale), sign: c.signs.sagittarius.name });
    case "jupiter9": case "jupiter4": case "saturn4": case "saturn9":
      return t[f.key].replace("{when}", when(f.fromMonth, f.toMonth));
    case "transitMoon": {
      const dates = f.exact.length ? ` (${joinList(f.exact.map((d) => fmtDay(d, locale)), locale)})` : "";
      return fillPlain(t.transitMoon, { transit: c.points[f.transit].name, verb: c.aspectNames[f.aspect].verb, text: c.move.moonText[f.transit] }) + dates;
    }
    case "transitAngle": {
      const dates = f.exact.length ? ` (${joinList(f.exact.map((d) => fmtDay(d, locale)), locale)})` : "";
      const axis = f.angle === "mc" ? t.angleIc : t.angleAsc;
      return fillPlain(t.transitAngle, { transit: c.points[f.transit].name, verb: c.aspectNames[f.aspect].verb, angle: c.points[f.angle].name, text: axis }) + dates;
    }
    case "eclipse":
      return fillPlain(t.eclipse, {
        kind: f.kind === "new" ? "solar" : "lunar", date: fmtDay(f.date, locale), house: `${ordinalHouse(f.house)} house`, area: c.houses[f.house - 1].area,
      });
  }
}

export type MoveCityView = {
  slug: string; name: string; country: string; fit: number;
  work: number; home: number; start: number;
  /** "Jupiter overhead, 20 km: for work" */
  lines: { planet: string; id: string; angle: string; km: number; theme: Theme; note: string }[];
};

const SETTLE: Theme[] = ["career", "rest", "growth"];
export function cityView(mc: MoveCity<City>, locale: Locale): MoveCityView {
  const c = getContent(locale);
  const best = (h: LineHit): Theme => SETTLE.reduce((a, b) => (lineThemeWeight(h.planet, h.angle, b) > lineThemeWeight(h.planet, h.angle, a) ? b : a));
  return {
    slug: mc.city.slug, name: mc.city.name, country: countryName(mc.city.country, locale), fit: mc.fit,
    work: mc.scores.career, home: mc.scores.rest, start: mc.scores.growth,
    lines: mc.hits.filter((h) => SETTLE.some((t) => lineThemeWeight(h.planet, h.angle, t) > 0.3)).slice(0, 3).map((h) => ({
      planet: c.points[h.planet].name, id: h.planet, angle: c.angleNames[h.angle].short.toLowerCase(), km: Math.round(h.distanceKm / 10) * 10,
      theme: best(h), note: c.lineTheme[h.planet][best(h)],
    })),
  };
}

export type MoveView = {
  timeKnown: boolean;
  score: number;
  band: string;
  bandText: string;
  natal: string[];
  year: string[];
  windows: string[];
  cities: MoveCityView[];
  remedies: string[];
};

export function computeMove(birth: BirthInput): { chart: Chart; result: MoveResult; cities: MoveCity<City>[] } {
  const chart = buildChart(birth);
  return { chart, result: moveReading(chart), cities: moveCities(chart, CITIES) };
}

/** The free result: enough to be useful on its own. */
export function moveView(birth: BirthInput, locale: Locale): MoveView {
  const c = getContent(locale), m = c.move;
  const { chart, result, cities } = computeMove(birth);
  const months = c.year.monthNames;
  return {
    timeKnown: result.timeKnown,
    score: result.score,
    band: m.bands[result.band].name,
    bandText: m.bands[result.band].text,
    natal: result.natal.length ? result.natal.slice(0, 3).map((f) => factorText(f, chart, locale)) : [m.factors.natalNone],
    year: result.year.length ? result.year.slice(0, 3).map((f) => factorText(f, chart, locale)) : [m.factors.yearNone],
    windows: result.windows.map((w) => (w.from === w.to ? months[w.from] : fillPlain(m.window, { from: months[w.from], to: months[w.to] }))),
    cities: cities.slice(0, 3).map((x) => cityView(x, locale)),
    remedies: m.remedies[result.band],
  };
}
