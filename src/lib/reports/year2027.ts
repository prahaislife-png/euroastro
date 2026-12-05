import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { buildChart, natureOf, type Chart } from "../engine/chart";
import { longitude, signIndex, signOf } from "../engine/core";
import {
  REPORT_YEAR, TRANSIT_PLANETS, monthlyPlacement, yearLunations, yearRetrogrades, yearTransits, type TransitHit,
} from "../engine/transits";
import { esc, fill, fmtDay, fmtDayShort, h2, h3, joinList, note, ordinalHouse, p, remedy, section, todo } from "./html";
import { birthLine, disclaimer, reportHead, threeSigns, wheelFigure, wrap } from "./common";
import type { RenderedReport } from "./index";

/** The transits worth writing about: exact this year, or very close. */
export function mainTransits(chart: Chart): TransitHit[] {
  return yearTransits(chart).filter((t) => t.exact.length > 0 || t.closest < 0.75).slice(0, 8);
}

export function transitTitle(hit: TransitHit, locale: Locale): string {
  const c = getContent(locale);
  return fill(c.year.transitHeading, {
    transit: c.points[hit.transit].name, verb: c.aspectNames[hit.aspect].verb, natal: c.points[hit.natal].name,
  });
}

const PERSONAL = ["sun", "moon", "mercury", "venus", "mars", "asc", "mc"] as const;
type Personal = (typeof PERSONAL)[number];
const isPersonal = (p: string): p is Personal => (PERSONAL as readonly string[]).includes(p);

/** The dedicated reading for a transit: text and advice. */
export function transitReading(hit: TransitHit, locale: Locale): { text: string; advice: string } {
  const c = getContent(locale);
  const nature = natureOf(hit.aspect);
  return isPersonal(hit.natal) ? c.transitTexts[hit.transit][hit.natal][nature] : c.cycleTexts[hit.transit][nature];
}

/** "Your Sun is in Cancer, a sign that ... It sits in your 9th house, so ..." */
function natalContext(hit: TransitHit, chart: Chart, locale: Locale): string {
  const c = getContent(locale), y = c.year;
  if (!isPersonal(hit.natal)) return "";
  const lon = hit.natal === "asc" ? chart.angles!.asc : hit.natal === "mc" ? chart.angles!.mc : chart.planets[hit.natal].lon;
  const sign = signOf(lon);
  let out = fill(y.context, { natal: c.points[hit.natal].name, sign: c.signs[sign].name, style: c.signs[sign].style });
  const house = hit.natal === "asc" || hit.natal === "mc" ? null : chart.planets[hit.natal].house;
  if (house) out += " " + fill(y.contextHouse, { house: `${ordinalHouse(house)} house`, area: c.houses[house - 1].area });
  return out;
}

function passesLine(hit: TransitHit, locale: Locale): string {
  const y = getContent(locale).year;
  const d = hit.exact.map((x) => fmtDay(x, locale));
  if (d.length === 0) return fill(y.passes.none, { a: fmtDay(hit.closestDate, locale) });
  if (d.length === 1) return fill(y.passes.one, { a: d[0] });
  if (d.length === 2) return fill(y.passes.two, { a: d[0], b: d[1] });
  return fill(y.passes.three, { a: d[0], b: d[1], c: joinList(d.slice(2), locale) });
}

function transitCard(hit: TransitHit, chart: Chart, locale: Locale, top = false): string {
  const c = getContent(locale);
  const reading = transitReading(hit, locale);
  const meta = [passesLine(hit, locale)];
  if (hit.windows.length) {
    meta.push(fill(c.year.active, {
      periods: joinList(hit.windows.map((w) => `${fmtDayShort(w.from, locale)} \u2013 ${fmtDayShort(w.to, locale)}`), locale),
    }));
  }
  const context = natalContext(hit, chart, locale);
  return `<div class="ea-card"><h3>${transitTitle(hit, locale)}</h3>${top ? p(esc(c.year.weightTop), "ea-meta") : ""}${p(esc(reading.text))}${context ? p(context) : ""}<p class="ea-meta">${meta.join(" ")}</p>${todo(c.labels.todo, reading.advice)}${remedy(c.labels.remedy, c.practice[hit.transit])}</div>`;
}

export function buildYear2027(birth: BirthInput, locale: Locale): RenderedReport {
  const c = getContent(locale), m = getMessages(locale), y = c.year;
  const chart = buildChart(birth);
  const transits = mainTransits(chart);
  const lunations = yearLunations(chart);
  const retros = yearRetrogrades(chart);
  const parts: string[] = [];

  parts.push(reportHead({
    kicker: m.report.kicker2027, title: m.products.year2027.name, subtitle: fill(m.report.forName, { name: birth.name }),
    lines: [birthLine(birth, locale)], figure: wheelFigure(chart, birth.name, locale), extra: threeSigns(chart, locale),
  }, locale));

  if (!chart.timeKnown) {
    let text = y.noTimeNote;
    if (chart.moonSignUncertain) {
      const idx = signIndex(chart.planets.moon.lon);
      const other = signOf((idx + (chart.planets.moon.degree > 15 ? 1 : -1) + 12) % 12 * 30 + 1);
      text += " " + fill(y.moonUncertain, { a: c.signs[chart.planets.moon.sign].name, b: c.signs[other].name });
    }
    parts.push(section("", note(text)));
  }

  // Headline
  parts.push(section("", h2(y.headlineTitle) + (transits[0] ? transitCard(transits[0], chart, locale, true) : p(esc(y.headlineNone)))));

  // The sky of the year
  const sky: string[] = [h2(y.sky.title), p(esc(y.sky.intro))];
  const skyLines = TRANSIT_PLANETS.map((planet) => {
    const signs = [...new Set(monthlyPlacement(chart, planet).map((x) => x.sign))];
    return signs.length === 1
      ? fill(y.sky.stays, { planet: c.points[planet].name, sign: c.signs[signs[0]].name })
      : fill(y.sky.splits, { planet: c.points[planet].name, signs: joinList(signs.map((s) => c.signs[s].name), locale) });
  });
  sky.push(`<ul>${skyLines.map((l) => `<li>${l}</li>`).join("")}</ul>`);
  const eclipses = lunations.filter((l) => l.eclipse);
  if (eclipses.length) {
    sky.push(p(fill(y.sky.eclipses, {
      list: joinList(eclipses.map((e) => y.sky.eclipseItem
        .replace("{kind}", e.kind === "new" ? m.report.solar : m.report.lunar)
        .replace("{sign}", c.signs[e.sign].name).replace("{date}", fmtDay(e.date, locale))), locale),
    })));
  }
  if (retros.length) {
    sky.push(p(fill(y.sky.retrogrades, {
      list: joinList(retros.map((r) => y.sky.retroItem.replace("{planet}", c.points[r.planet].name)
        .replace("{from}", fmtDayShort(r.from, locale)).replace("{to}", fmtDayShort(r.to, locale))), locale),
    })));
  }
  parts.push(section("", sky.join("")));

  // Major transits
  if (transits.length > 1) {
    parts.push(section("", h2(y.transitsTitle) + p(esc(y.transitsIntro)) + transits.slice(1).map((t) => transitCard(t, chart, locale)).join("")));
  }

  // Jupiter and Saturn through the houses
  if (chart.houses) {
    parts.push(section("", h2(y.housesTitle) + p(esc(y.housesIntro)) + p(houseText(chart, "jupiter", locale)) + p(houseText(chart, "saturn", locale))));
  }

  // Month by month
  const months: string[] = [h2(y.monthsTitle), p(esc(y.monthsIntro))];
  const natalSun = signIndex(chart.planets.sun.lon);
  for (let mo = 0; mo < 12; mo++) {
    const sunSign = signIndex(longitude("sun", new Date(Date.UTC(REPORT_YEAR, mo, 10))));
    const solarHouse = (sunSign - natalSun + 12) % 12;
    const items: string[] = [p(esc(c.houses[solarHouse].season))];
    for (const l of lunations.filter((x) => x.date.getUTCMonth() === mo)) {
      const head = fill(l.kind === "new" ? y.newMoonLine : y.fullMoonLine, { sign: c.signs[l.sign].name, date: fmtDay(l.date, locale) });
      const reading = l.house
        ? esc(l.kind === "new" ? c.houses[l.house - 1].newMoon : c.houses[l.house - 1].fullMoon)
        : fill(y.bySign, { theme: c.signs[l.sign].lunation });
      const linked = l.touches.map((pt) => transits.find((t) => t.natal === pt)).find(Boolean);
      const extra = [
        l.eclipse ? esc(y.eclipseTag) : "",
        linked
          ? fill(y.lunationLink, {
              natal: c.points[linked.natal].name, transit: c.points[linked.transit].name,
              moon: l.kind === "new" ? y.newMoon : y.fullMoon, theme: c.transitTheme[linked.transit],
            })
          : l.touches.length ? fill(y.touches, { points: joinList(l.touches.map((t) => c.points[t].name), locale) }) : "",
      ].filter(Boolean).join(" ");
      items.push(p(`<b>${head}</b> ${reading}${extra ? " " + extra : ""}`));
    }
    const monthStart = Date.UTC(REPORT_YEAR, mo, 1), monthEnd = Date.UTC(REPORT_YEAR, mo + 1, 1);
    const background: string[] = [];
    for (const t of transits) {
      const peaks = t.exact.filter((x) => x.getUTCMonth() === mo);
      for (const d of peaks) {
        items.push(p(`<b>${fill(y.transitPeak, {
          transit: c.points[t.transit].name, verb: c.aspectNames[t.aspect].verb, natal: c.points[t.natal].name, date: fmtDay(d, locale),
        })}</b> ${fill(y.peakAdvice, { advice: transitReading(t, locale).advice })}`));
      }
      if (!peaks.length && t.windows.some((w) => w.from.getTime() < monthEnd && w.to.getTime() >= monthStart)) {
        background.push(fill(y.backgroundItem, { transit: c.points[t.transit].name, adj: c.aspectNames[t.aspect].adj, natal: c.points[t.natal].name }));
      }
    }
    if (background.length) items.push(p(fill(y.background, { list: joinList(background.slice(0, 4), locale) }), "ea-meta"));
    for (const r of retros.filter((x) => x.from.getUTCFullYear() === REPORT_YEAR && x.from.getUTCMonth() === mo)) {
      items.push(p(fill(y.retroLine, {
        planet: c.points[r.planet].name, from: fmtDayShort(r.from, locale), to: fmtDayShort(r.to, locale),
        effect: r.house ? c.houses[r.house - 1].retrograde : y.retroGeneric,
      })));
    }
    months.push(`<div class="ea-month">${h3(`${y.monthNames[mo]} ${REPORT_YEAR}`)}${items.join("")}</div>`);
  }
  parts.push(section("", months.join("")));

  parts.push(section("", h2(y.closingTitle) + p(esc(y.closing)) + disclaimer(locale)));
  return { title: `${m.products.year2027.name}: ${birth.name}`, body: wrap(parts.join("")) };
}

function houseText(chart: Chart, planet: "jupiter" | "saturn", locale: Locale): string {
  const c = getContent(locale), y = c.year;
  const months = monthlyPlacement(chart, planet);
  const first = months[0].house!;
  const change = months.findIndex((x) => x.house !== first);
  const until = change > 0
    ? fill(y.until, { month: y.monthNames[change], house: `${ordinalHouse(months[change].house!)} house`, area: c.houses[months[change].house! - 1].area })
    : "";
  const template = planet === "jupiter" ? y.jupiterHouse : y.saturnHouse;
  const [before, after] = template.split("{until}");
  return fill(before, { house: `${ordinalHouse(first)} house`, area: c.houses[first - 1].area }) + until + esc(after ?? "");
}
