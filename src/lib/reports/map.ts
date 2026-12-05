import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { buildChart } from "../engine/chart";
import { THEMES, lineThemeWeight, scoreCities, type CityScore, type LineHit, type Theme } from "../engine/lines";
import { CITIES, countryName, type City } from "../cities";
import { esc, fill, h2, h3, note, p, remedy, section, todo } from "./html";
import { birthLine, disclaimer, planetGlyph, reportHead, threeSigns, wrap } from "./common";
import { COLORS, europeMapSvg, type MapMarker } from "./svg";
import type { RenderedReport } from "./index";

export function buildMap(birth: BirthInput, locale: Locale): RenderedReport {
  const c = getContent(locale), m = getMessages(locale), t = c.mapReport;
  const chart = buildChart(birth);
  const parts: string[] = [];
  parts.push(reportHead({
    kicker: m.report.kickerMap, title: t.title, subtitle: fill(t.subtitle, { name: birth.name }),
    lines: [birthLine(birth, locale)], extra: threeSigns(chart, locale),
  }, locale));
  if (!chart.timeKnown) {
    parts.push(section("", note(t.needsTime) + disclaimer(locale)));
    return { title: `${t.title}: ${birth.name}`, body: wrap(parts.join("")) };
  }

  const scored = scoreCities(chart, CITIES);
  const hitLabel = (h: LineHit) =>
    `${planetGlyph(h.planet)} ${fill(t.cityLine, { planet: c.points[h.planet].name, angle: c.angleNames[h.angle].short.toLowerCase(), km: Math.round(h.distanceKm / 10) * 10 })}. ${esc(
      h.strength > 0.8 ? t.strength.on : h.strength > 0.45 ? t.strength.near : t.strength.edge)}`;
  const cityHead = (s: CityScore<City>) => `${esc(s.city.name)}, ${esc(countryName(s.city.country, locale))}`;

  // Best cities per theme
  const best: Record<Theme, CityScore<City>[]> = { love: [], career: [], rest: [], growth: [] };
  for (const theme of THEMES) {
    best[theme] = [...scored].sort((x, y) => y.scores[theme] - x.scores[theme]).filter((s) => s.scores[theme] > 55).slice(0, 3);
  }
  const markers: MapMarker[] = [];
  for (const theme of THEMES) {
    const top = best[theme][0];
    if (top && !markers.some((x) => x.name === top.city.name)) markers.push({ name: top.city.name, lat: top.city.lat, lon: top.city.lon, color: COLORS[theme] });
  }

  parts.push(section("", p(esc(t.intro), "ea-lead")
    + `<figure class="ea-figure wide">${europeMapSvg(chart, markers, t.title)}<figcaption>${esc(t.mapCaption)}</figcaption></figure>`));
  parts.push(section("", h2(t.howTitle) + p(esc(t.how))
    + `<ul>${(["asc", "dsc", "mc", "ic"] as const).map((a) => `<li><b>${esc(c.angleNames[a].name)}.</b> ${esc(c.angleNames[a].frame)}</li>`).join("")}</ul>`));

  const themed: string[] = [h2(t.bestTitle)];
  let anyBest = false;
  for (const theme of THEMES) {
    if (!best[theme].length) continue;
    anyBest = true;
    themed.push(h3(fill(t.themeBest, { theme: c.themes[theme].name })) + `<p class="ea-meta">${esc(c.themes[theme].intro)}</p>`);
    for (const s of best[theme]) {
      const relevant = s.hits.filter((h) => lineThemeWeight(h.planet, h.angle, theme) > 0.3).slice(0, 2);
      themed.push(`<div class="ea-card"><div class="ea-score"><h3>${cityHead(s)}</h3><b style="color:${COLORS[theme]}">${fill(t.scoreLabel, { score: s.scores[theme] })}</b></div>${relevant
        .map((h) => `<p class="ea-meta">${hitLabel(h)}</p>${p(esc(c.lineTheme[h.planet][theme]))}`).join("")}${relevant[0] ? todo(c.labels.todo, c.lineUse[relevant[0].planet]) : ""}</div>`);
    }
  }
  if (!anyBest) themed.push(note(t.noEurope));
  parts.push(section("", themed.join("")));

  // Top ten overall
  const top = [...scored].sort((x, y) => y.overall - x.overall).slice(0, 10);
  parts.push(section("", h2(t.topTitle) + `<table><thead><tr><th></th>${THEMES.map((th) => `<th>${esc(c.themes[th].name)}</th>`).join("")}</tr></thead><tbody>${top
    .map((s) => `<tr><td><b>${esc(s.city.name)}</b>, ${esc(countryName(s.city.country, locale))}</td>${THEMES.map((th) => `<td>${s.scores[th]}</td>`).join("")}</tr>`).join("")}</tbody></table>`));

  // Every line that crosses Europe
  const byLine = new Map<string, { hit: LineHit; cities: { city: City; km: number }[] }>();
  for (const s of scored) {
    for (const h of s.hits) {
      const k = `${h.planet}-${h.angle}`;
      const entry = byLine.get(k) ?? { hit: h, cities: [] };
      entry.cities.push({ city: s.city, km: h.distanceKm });
      byLine.set(k, entry);
    }
  }
  const lines = [...byLine.values()].map((e) => {
    e.cities.sort((x, y) => x.km - y.km);
    return h3(`${c.points[e.hit.planet].name}: ${c.angleNames[e.hit.angle].name.toLowerCase()}`)
      + p(`${planetGlyph(e.hit.planet)} ${esc(c.lineCombo[e.hit.planet][e.hit.angle])} ${esc(c.angleNames[e.hit.angle].frame)}`)
      + todo(c.labels.todo, c.lineUse[e.hit.planet])
      + `<p class="ea-meta">${fill(t.lineCities, { cities: e.cities.slice(0, 5).map((x) => `${x.city.name} (${Math.round(x.km / 10) * 10} km)`).join(", ") })}</p>`;
  });
  if (lines.length) {
    parts.push(section("", h2(t.allLinesTitle) + p(esc(t.allLinesIntro)) + lines.join("")
      + ""));
  }

  // Demanding places
  const care = scored
    .filter((s) => s.hits[0] && s.hits[0].strength > 0.55 && ["saturn", "pluto", "mars"].includes(s.hits[0].planet))
    .sort((x, y) => y.hits[0].strength - x.hits[0].strength).slice(0, 5);
  if (care.length) {
    parts.push(section("", h2(t.careTitle) + p(esc(t.careIntro)) + care.map((s) =>
      `<div class="ea-card"><h3>${cityHead(s)}</h3><p class="ea-meta">${hitLabel(s.hits[0])}</p>${p(esc(c.lineCombo[s.hits[0].planet][s.hits[0].angle]))}${todo(c.labels.todo, c.lineUse[s.hits[0].planet])}${remedy(c.labels.remedy, c.practice[s.hits[0].planet])}</div>`).join("")));
  }

  parts.push(section("", h2(t.closingTitle) + p(esc(t.closing)) + disclaimer(locale)));
  return { title: `${t.title}: ${birth.name}`, body: wrap(parts.join("")) };
}
