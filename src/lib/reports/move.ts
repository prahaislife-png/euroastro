import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { cityView, computeMove, euCityCount, factorText } from "../move";
import { yearRetrogrades } from "../engine/transits";
import { esc, fill, fmtDayShort, h2, h3, note, p, remedy, section, todo } from "./html";
import { birthLine, disclaimer, planetGlyph, reportHead, threeSigns, wrap } from "./common";
import { COLORS, europeMapSvg } from "./svg";
import type { PlanetId } from "../engine/core";
import type { RenderedReport } from "./index";

export function buildMove(birth: BirthInput, locale: Locale): RenderedReport {
  const c = getContent(locale), m = getMessages(locale), t = c.move, r = t.report;
  const { chart, result, cities } = computeMove(birth);
  const months = c.year.monthNames;
  const top = cities.slice(0, 8);
  const parts: string[] = [];

  const markers = top.slice(0, 5).map((x) => ({ name: x.city.name, lat: x.city.lat, lon: x.city.lon, color: COLORS.gold }));
  parts.push(reportHead({
    kicker: r.kicker, title: m.products.move.name, subtitle: fill(r.subtitle, { name: birth.name }), lines: [birthLine(birth, locale)],
    figure: chart.timeKnown ? `<figure class="ea-figure wide">${europeMapSvg(chart, markers, m.products.move.name)}</figure>` : "",
    extra: threeSigns(chart, locale),
  }, locale));

  parts.push(section("", p(esc(r.intro), "ea-lead") + note(t.western) + (chart.timeKnown ? "" : note(t.needsTime))));

  // The signal
  const band = t.bands[result.band];
  parts.push(section("", h2(t.signalTitle)
    + `<p class="ea-big">${result.score}<span style="font-size:.3em;letter-spacing:0;color:#6a6880"> / 100</span></p>`
    + h3(band.name) + p(esc(band.text))
    + t.remedies[result.band].map((x) => todo(c.labels.todo, x)).join("")));

  // Reasons
  parts.push(section("", h2(t.natalTitle)
    + (result.natal.length ? result.natal.map((f) => p(esc(factorText(f, chart, locale)))).join("") : p(esc(t.factors.natalNone)))));
  parts.push(section("", h2(t.yearTitle)
    + (result.year.length ? result.year.map((f) => p(esc(factorText(f, chart, locale)))).join("") : p(esc(t.factors.yearNone)))));

  // Month by month
  const retros = yearRetrogrades(chart).filter((x) => x.planet === "mercury");
  const rows = result.months.map((mo, i) => {
    const label = mo.status === "go" ? r.monthGo : mo.status === "wait" ? r.monthWait : r.monthSteady;
    const text = mo.status === "go" ? r.monthGoText : mo.status === "wait" ? r.monthWaitText : r.monthSteadyText;
    const retro = retros.find((x) => x.from.getUTCMonth() === i || x.to.getUTCMonth() === i);
    const why = mo.status === "go" && mo.reasons[0] ? " " + esc(factorText(mo.reasons[0], chart, locale)) : "";
    const extra = mo.status === "wait" && retro ? " " + fill(r.retro, { from: fmtDayShort(retro.from, locale), to: fmtDayShort(retro.to, locale) }) : "";
    return `<div class="ea-month">${h3(months[i])}<p><span class="ea-tag ${mo.status}">${esc(label)}</span>${esc(text)}${extra}${why}</p></div>`;
  });
  parts.push(section("", h2(r.monthsTitle) + p(esc(r.monthsIntro)) + rows.join("")));

  // Cities
  if (top.length) {
    const cards = top.map((x) => {
      const v = cityView(x, locale);
      const lines = v.lines.map((l) => `<p class="ea-meta">${planetGlyph(l.id as PlanetId)} ${esc(l.planet)} ${esc(l.angle)}, ${l.km} km ${esc(t.lineFor[l.theme])}</p>${p(esc(l.note))}`).join("")
        || p(esc(c.mapReport.noLines));
      const use = x.hits[0] ? todo(c.labels.todo, c.lineUse[x.hits[0].planet]) : "";
      return `<div class="ea-card"><div class="ea-score">${h3(`${v.name}, ${v.country}`)}<b>${v.fit}</b></div><p class="ea-meta">${esc(r.cityWork)} ${v.work} · ${esc(r.cityHome)} ${v.home} · ${esc(r.citySocial)} ${x.scores.love}</p>${lines}${use}</div>`;
    });
    parts.push(section("", h2(t.citiesTitle) + p(fill(t.citiesIntro, { count: euCityCount() })) + cards.join("")));

    const care = cities.filter((x) => x.hits[0] && x.hits[0].strength > 0.55 && ["saturn", "pluto", "mars"].includes(x.hits[0].planet)).slice(0, 4);
    if (care.length) {
      parts.push(section("", h2(r.careTitle) + p(esc(r.careIntro)) + care.map((x) => {
        const h = x.hits[0];
        return `<div class="ea-card">${h3(`${x.city.name}`)}<p class="ea-meta">${planetGlyph(h.planet)} ${esc(c.points[h.planet].name)} ${esc(c.angleNames[h.angle].short.toLowerCase())}, ${Math.round(h.distanceKm / 10) * 10} km</p>${p(esc(c.lineTheme[h.planet].career))}${remedy(c.labels.remedy, c.practice[h.planet])}</div>`;
      }).join("")));
    }
  }

  // Remedies for the planets at work this year
  const planets = [...new Set(result.year.flatMap((f) => ("transit" in f ? [f.transit] : f.key.startsWith("jupiter") ? ["jupiter" as const] : f.key.startsWith("saturn") ? ["saturn" as const] : [])))].slice(0, 3);
  if (planets.length) {
    parts.push(section("", h2(c.labels.remedies) + p(esc(c.labels.remediesIntro))
      + planets.map((pl) => remedy(c.points[pl].name, c.practice[pl])).join("")));
  }

  parts.push(section("", h2(r.checklistTitle) + `<ul>${r.checklist.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` + p(esc(r.closing)) + note(t.notAdvice) + disclaimer(locale)));
  return { title: `${m.products.move.name}: ${birth.name}`, body: wrap(parts.join("")) };
}
