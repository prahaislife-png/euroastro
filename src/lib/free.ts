// Free previews. Everything here is safe to send to the browser before payment.
import { getContent } from "@/content";
import type { Locale } from "@/i18n/config";
import type { BirthInput } from "./birth";
import { buildChart, dominant, risingSign, type Chart } from "./engine/chart";

const thinElement = (chart: Chart) =>
  (Object.keys(chart.elements) as (keyof Chart["elements"])[]).reduce((x, y) => (chart.elements[y] < chart.elements[x] ? y : x));
import { PLANETS, SIGNS, type SignId } from "./engine/core";
import { COUPLE_THEMES, synastry } from "./engine/synastry";
import {
  THEMES, combineScores, lineThemes, linePaths, linesNear, scoreHits, subPoints, type LinePath, type Theme,
} from "./engine/lines";
import { EUROPE_BOX, pathFromLonLat, project } from "./geo";
import { CITIES } from "./cities";
import { chartWheelSvg, planetColor, PLANET_GLYPH, SIGN_GLYPHS } from "./reports/svg";
import { mainTransits, transitReading, transitTitle } from "./reports/year2027";
import { fmtDay } from "./reports/html";
import { getMessages, fmt } from "@/i18n";
import type { CityReading, FreeChart, FreeCity, FreeDuo, FreeLine, FreeMap, SignTile, Teaser2027, TeaserCouple } from "./free-types";
import type { City } from "./cities";

type Kind = "sunShort" | "moonShort" | "risingShort";
function tile(sign: SignId, kind: Kind, locale: Locale): SignTile {
  const c = getContent(locale);
  return { sign, name: c.signs[sign].name, glyph: SIGN_GLYPHS[SIGNS.indexOf(sign)], text: c.signs[sign][kind] };
}
const moonTile = (chart: Chart, locale: Locale) =>
  chart.moonSignUncertain ? null : tile(chart.planets.moon.sign, "moonShort", locale);

export function freeChart(birth: BirthInput, locale: Locale): FreeChart {
  const c = getContent(locale), m = getMessages(locale);
  const chart = buildChart(birth);
  const rising = risingSign(chart);
  return {
    timeKnown: chart.timeKnown,
    sun: tile(chart.planets.sun.sign, "sunShort", locale),
    moon: moonTile(chart, locale),
    rising: rising ? tile(rising, "risingShort", locale) : null,
    wheel: chartWheelSvg(chart, fmt(m.report.wheelOf, { name: birth.name }), "dark"),
    planets: PLANETS.map((id) => {
      const p = chart.planets[id];
      return {
        id, name: c.points[id].name, glyph: PLANET_GLYPH[id], sign: c.signs[p.sign].name,
        signGlyph: SIGN_GLYPHS[SIGNS.indexOf(p.sign)],
        degree: id === "moon" && !chart.timeKnown ? "" : `${Math.floor(p.degree)}°`,
        house: p.house, retrograde: p.retrograde,
      };
    }),
    meaning: [
      c.elements[dominant(chart.elements)].dominant,
      c.elementRemedy[thinElement(chart)].lack,
    ],
    todo: c.elementRemedy[thinElement(chart)].remedy,
  };
}

export function teaser2027(birth: BirthInput, locale: Locale): Teaser2027 {
  const chart = buildChart(birth);
  const top = mainTransits(chart)[0];
  return {
    timeKnown: chart.timeKnown,
    sun: tile(chart.planets.sun.sign, "sunShort", locale),
    moon: moonTile(chart, locale),
    headline: top
      ? {
          title: transitTitle(top, locale).replace(/&#39;/g, "'").replace(/&amp;/g, "&"), dates: top.exact.map((d) => fmtDay(d, locale)),
          transit: top.transit, natal: top.natal, aspect: getContent(locale).aspectNames[top.aspect].name,
          meaning: transitReading(top, locale).text.split(". ")[0] + ".",
        }
      : null,
  };
}

export function teaserCouple(a: BirthInput, b: BirthInput, locale: Locale): TeaserCouple {
  const c = getContent(locale);
  const ca = buildChart(a), cb = buildChart(b);
  const syn = synastry(ca, cb);
  const best = COUPLE_THEMES.filter((t) => t !== "edge").reduce((x, y) => (syn.scores[y] > syn.scores[x] ? y : x));
  return {
    a: { sun: tile(ca.planets.sun.sign, "sunShort", locale), moon: moonTile(ca, locale) },
    b: { sun: tile(cb.planets.sun.sign, "sunShort", locale), moon: moonTile(cb, locale) },
    strongest: c.coupleThemes[best].name,
  };
}

function labelPoint(path: LinePath): [number, number] {
  if (path.angle === "mc" || path.angle === "ic") return project(path.points[0][0], EUROPE_BOX.south + 2.2);
  const inside = path.points.filter((p) => p[1] > EUROPE_BOX.south + 1.5 && p[1] < EUROPE_BOX.north - 1.5
    && p[0] > EUROPE_BOX.west + 1.5 && p[0] < EUROPE_BOX.east - 1.5);
  const p = inside[Math.floor(inside.length * 0.15)] ?? path.points[Math.floor(path.points.length / 2)];
  return project(p[0], p[1]);
}

/** Lines and nearby-city data for the interactive map. Needs a birth time. */
export function freeMap(birth: BirthInput, locale: Locale): FreeMap | null {
  const c = getContent(locale);
  const chart = buildChart(birth);
  if (!chart.timeKnown) return null;
  const points = subPoints(chart);
  const seen = new Set<string>();
  const lines: FreeLine[] = [];
  for (const path of linePaths(points, EUROPE_BOX)) {
    let key = `${path.planet}-${path.angle}`;
    if (seen.has(key)) key += `-${lines.length}`;
    seen.add(key);
    lines.push({
      key, planet: path.planet, planetName: c.points[path.planet].name, glyph: PLANET_GLYPH[path.planet], angle: path.angle,
      angleName: c.angleNames[path.angle].short, color: planetColor(path.planet, "dark"), themes: lineThemes(path.planet, path.angle),
      meaning: c.lineCombo[path.planet][path.angle], use: c.lineUse[path.planet],
      d: pathFromLonLat(path.points), label: labelPoint(path),
    });
  }
  const cities: FreeCity[] = CITIES.map((city) => {
    const [x, y] = project(city.lon, city.lat);
    const hits = linesNear(points, city.lat, city.lon);
    const scores = scoreHits(hits);
    return {
      good: THEMES.filter((t) => scores[t] >= 62),
      hard: !!hits[0] && hits[0].strength > 0.55 && ["saturn", "pluto", "mars"].includes(hits[0].planet),
      slug: city.slug, name: city.name, x, y, rank: city.population > 1_400_000 ? 2 : city.capital || city.population > 500_000 ? 1 : 0,
      hits: hits.map((h) => [`${h.planet}-${h.angle}`, Math.round(h.distanceKm / 10) * 10] as [string, number]),
    };
  });
  return { lines, cities };
}

/** Duo mode: both maps, plus the cities that suit both people for each theme, with the lines that explain why. */
export function freeDuo(a: BirthInput, b: BirthInput, locale: Locale): FreeDuo | null {
  const c = getContent(locale);
  const ma = freeMap(a, locale), mb = freeMap(b, locale);
  if (!ma || !mb) return null;
  const pa = subPoints(buildChart(a)), pb = subPoints(buildChart(b));
  const scored = CITIES.map((city) => {
    const ha = linesNear(pa, city.lat, city.lon), hb = linesNear(pb, city.lat, city.lon);
    return { city, ha, hb, scores: combineScores(scoreHits(ha), scoreHits(hb)) };
  });
  const label = (hits: ReturnType<typeof linesNear>, theme: Theme) => {
    const own = hits.filter((h) => lineThemes(h.planet, h.angle).includes(theme)).slice(0, 2);
    if (!own.length) return null;
    return {
      lines: own.map((h) => `${c.points[h.planet].name} ${c.angleNames[h.angle].short.toLowerCase()}, ${Math.round(h.distanceKm / 10) * 10} km`),
      meaning: c.lineTheme[own[0].planet][theme].split(". ")[0].replace(/\.$/, "") + ".",
    };
  };
  const best = {} as FreeDuo["best"];
  for (const t of THEMES) {
    best[t] = [...scored].sort((x, y) => y.scores[t] - x.scores[t]).filter((s) => s.scores[t] > 55).slice(0, 3)
      .map((s) => ({ slug: s.city.slug, name: s.city.name, a: label(s.ha, t), b: label(s.hb, t) }));
  }
  const overall = [...scored].sort((x, y) => THEMES.reduce((n, t) => n + y.scores[t], 0) - THEMES.reduce((n, t) => n + x.scores[t], 0))[0];
  const themes = overall ? THEMES.filter((t) => overall.scores[t] >= 60) : [];
  return { a: ma, b: mb, best, top: overall && themes.length ? { slug: overall.city.slug, name: overall.city.name, themes } : null };
}

/** Free city reading: which lines run near a city, with the general meaning of each planet's lines. */
export function cityReading(birth: BirthInput, city: City, locale: Locale): CityReading {
  const c = getContent(locale);
  const chart = buildChart(birth);
  if (!chart.timeKnown) return { timeKnown: false, hits: [] };
  return {
    timeKnown: true,
    hits: linesNear(subPoints(chart), city.lat, city.lon).map((h) => ({
      key: `${h.planet}-${h.angle}`, id: h.planet, planet: c.points[h.planet].name, glyph: PLANET_GLYPH[h.planet], color: planetColor(h.planet, "dark"),
      angle: c.angleNames[h.angle].name, km: Math.round(h.distanceKm / 10) * 10, text: c.linePlanet[h.planet], frame: c.angleNames[h.angle].frame,
    })),
  };
}
