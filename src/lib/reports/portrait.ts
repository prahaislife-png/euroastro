import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { buildChart, dominant, natureOf, risingSign } from "../engine/chart";
import { PLANETS } from "../engine/core";
import { esc, fill, h2, h3, note, ordinalHouse, p, remedy, section, todo } from "./html";
import type { PointId } from "../engine/chart";

// When two planets clash, the remedy belongs to the heavier one.
const HEAVY: PointId[] = ["pluto", "neptune", "uranus", "saturn", "mars", "jupiter", "moon", "sun", "venus", "mercury"];
import { birthLine, disclaimer, planetGlyph, reportHead, signGlyph, threeSigns, wheelFigure, wrap } from "./common";
import type { RenderedReport } from "./index";

export function buildPortrait(birth: BirthInput, locale: Locale): RenderedReport {
  const c = getContent(locale), m = getMessages(locale), t = c.portrait;
  const chart = buildChart(birth);
  const pl = chart.planets;
  const rising = risingSign(chart);
  const parts: string[] = [];

  parts.push(reportHead({
    kicker: m.report.kickerPortrait, title: m.products.portrait.name, subtitle: fill(t.subtitle, { name: birth.name }),
    lines: [birthLine(birth, locale)], figure: wheelFigure(chart, birth.name, locale), extra: threeSigns(chart, locale),
  }, locale));

  parts.push(section("", p(esc(t.intro), "ea-lead") + (chart.timeKnown ? "" : note(t.noTime))));

  // Sun, Moon, rising
  const three: string[] = [h2(t.bigThreeTitle)];
  three.push(h3(fill(t.sunTitle, { sign: c.signs[pl.sun.sign].name })) + p(esc(c.signs[pl.sun.sign].sun)) + remedy(c.labels.remedy, c.practice.sun));
  if (chart.moonSignUncertain) three.push(note(c.year.moonUncertain.replace("{a}", c.signs[pl.moon.sign].name).replace("{b}", "the neighbouring sign")));
  else three.push(h3(fill(t.moonTitle, { sign: c.signs[pl.moon.sign].name })) + p(esc(c.signs[pl.moon.sign].moon)) + remedy(c.labels.remedy, c.practice.moon));
  if (rising) three.push(h3(fill(t.risingTitle, { sign: c.signs[rising].name })) + p(esc(c.signs[rising].rising)));
  parts.push(section("", three.join("")));

  // Elements and modes
  const thin = (Object.keys(chart.elements) as (keyof typeof chart.elements)[]).reduce((x, y) => (chart.elements[y] < chart.elements[x] ? y : x));
  parts.push(section("", h2(t.balanceTitle) + p(esc(c.elements[dominant(chart.elements)].dominant)) + p(esc(c.modes[dominant(chart.modes)].dominant))
    + p(esc(c.elementRemedy[thin].lack)) + todo(c.labels.todo, c.elementRemedy[thin].remedy)));

  // Mercury, Venus, Mars
  const personal: string[] = [h2(t.personalTitle)];
  for (const [id, title] of [["mercury", t.mercuryTitle], ["venus", t.venusTitle], ["mars", t.marsTitle]] as const) {
    let text = c.signs[pl[id].sign][id];
    if (pl[id].retrograde) text += " " + fill(t.retrograde, { planet: c.points[id].name });
    personal.push(h3(fill(title, { sign: c.signs[pl[id].sign].name })) + p(esc(text)));
  }
  parts.push(section("", personal.join("")));

  // Jupiter and Saturn
  parts.push(section("", h2(t.socialTitle)
    + p(fill(t.jupiter, { sign: c.signs[pl.jupiter.sign].name, keywords: c.signs[pl.jupiter.sign].keywords }))
    + p(fill(t.saturn, { sign: c.signs[pl.saturn.sign].name, keywords: c.signs[pl.saturn.sign].keywords }))));

  // Houses
  if (chart.houses) {
    const lines = PLANETS.map((id) => {
      const house = pl[id].house!;
      return p(fill(c.houses[house - 1].placement, { planet: c.points[id].name, stands: c.points[id].stands }));
    });
    parts.push(section("", h2(t.housesTitle) + p(esc(t.housesIntro)) + lines.join("")));
  }

  // Aspects
  const aspects = chart.aspects.slice(0, 6).map((a) => {
    const A = c.points[a.a], B = c.points[a.b];
    const heading = `${A.name} ${c.aspectNames[a.aspect].name} ${B.name}`;
    const core = c.pairCore(a.a, a.b);
    const nature = natureOf(a.aspect);
    const heavy = HEAVY.find((x) => x === a.a || x === a.b) ?? a.b;
    return h3(heading)
      + p(core ? esc(`${core} ${c.natalNature[nature]}`) : fill(c.natalAspect[nature], { A: A.name, B: B.name, a: A.stands, b: B.stands }))
      + (nature === "hard" ? remedy(c.labels.remedy, c.practice[heavy]) : "");
  });
  if (aspects.length) parts.push(section("", h2(t.aspectsTitle) + p(esc(t.aspectsIntro)) + aspects.join("")));

  // Table of positions
  const rows = PLANETS.map((id) =>
    `<tr><td>${planetGlyph(id)} ${esc(c.points[id].name)}${pl[id].retrograde ? ` <small>(${esc(m.report.retrograde)})</small>` : ""}</td><td>${signGlyph(pl[id].sign)} ${esc(c.signs[pl[id].sign].name)}</td><td>${
      id === "moon" && !chart.timeKnown ? "–" : `${Math.floor(pl[id].degree)}° ${String(Math.floor((pl[id].degree % 1) * 60)).padStart(2, "0")}′`
    }</td><td>${pl[id].house ? ordinalHouse(pl[id].house!) : "–"}</td></tr>`).join("");
  parts.push(section("", h2(t.tableTitle)
    + `<table><thead><tr><th>${esc(t.tablePlanet)}</th><th>${esc(t.tableSign)}</th><th>${esc(t.tableDegree)}</th><th>${esc(t.tableHouse)}</th></tr></thead><tbody>${rows}</tbody></table>`));

  parts.push(section("", h2(t.closingTitle) + p(esc(t.closing)) + disclaimer(locale)));
  return { title: `${m.products.portrait.name}: ${birth.name}`, body: wrap(parts.join("")) };
}
