import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { risingSign, type Chart } from "../engine/chart";
import { esc, fmtBirth } from "./html";
import { chartWheelSvg, PLANET_GLYPH, SIGN_GLYPHS } from "./svg";
import { SIGNS, type PlanetId, type SignId } from "../engine/core";

export const signGlyph = (s: SignId) => `<span class="ea-glyph">${SIGN_GLYPHS[SIGNS.indexOf(s)]}</span>`;
export const planetGlyph = (p: PlanetId) => `<span class="ea-glyph">${PLANET_GLYPH[p]}</span>`;

/** Sun, Moon and rising sign tiles. */
export function threeSigns(chart: Chart, locale: Locale): string {
  const c = getContent(locale), m = getMessages(locale);
  const rising = risingSign(chart);
  const tile = (label: string, value: string) => `<div><span>${esc(label)}</span><b>${value}</b></div>`;
  return `<div class="ea-three">${tile(m.report.sun, `${esc(c.signs[chart.planets.sun.sign].name)} ${signGlyph(chart.planets.sun.sign)}`)}${tile(
    m.report.moon,
    chart.moonSignUncertain ? esc(m.report.needsTime) : `${esc(c.signs[chart.planets.moon.sign].name)} ${signGlyph(chart.planets.moon.sign)}`,
  )}${tile(m.report.rising, rising ? `${esc(c.signs[rising].name)} ${signGlyph(rising)}` : esc(m.report.needsTime))}</div>`;
}

export function reportHead(
  opts: { kicker: string; title: string; subtitle: string; lines: string[]; extra?: string; figure?: string },
  locale: Locale,
): string {
  const m = getMessages(locale);
  return `<header class="ea-head"><p class="ea-brand">${esc(m.brand)}</p><p class="ea-kicker">${esc(opts.kicker)}</p><h1>${esc(opts.title)}</h1><p class="ea-sub ea-lead">${esc(opts.subtitle)}</p>${opts.lines
    .map((l) => `<p class="ea-sub">${esc(l)}</p>`)
    .join("")}${opts.figure ?? ""}${opts.extra ?? ""}</header>`;
}

export function birthLine(birth: BirthInput, locale: Locale): string {
  return fmtBirth(birth, locale);
}

export function wheelFigure(chart: Chart, name: string, locale: Locale): string {
  const m = getMessages(locale);
  const title = m.report.wheelOf.replace("{name}", name);
  return `<figure class="ea-figure">${chartWheelSvg(chart, title)}<figcaption>${esc(title)}</figcaption></figure>`;
}

export function disclaimer(locale: Locale): string {
  return `<p class="ea-disclaimer">${esc(getMessages(locale).disclaimer)}</p>`;
}

export const wrap = (inner: string) => `<div class="ea-report">${inner}</div>`;
