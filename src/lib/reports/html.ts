// Small HTML helpers for report bodies. Everything user-supplied passes through esc().
import type { Locale } from "@/i18n/config";
import type { BirthInput } from "../birth";

export function esc(s: string | number): string {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Fills {placeholders}; values are escaped, the template is trusted library text. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return esc(template).replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? esc(vars[k]) : ""));
}

export const p = (html: string, cls = "") => `<p${cls ? ` class="${cls}"` : ""}>${html}</p>`;
export const h2 = (text: string) => `<h2>${esc(text)}</h2>`;
export const h3 = (text: string) => `<h3>${esc(text)}</h3>`;
export const section = (cls: string, html: string) => `<section class="ea-sec ${cls}">${html}</section>`;
export const note = (text: string) => `<p class="ea-note">${esc(text)}</p>`;
/** "What to do": the action that follows from a reading. */
export const todo = (label: string, text: string) => `<p class="ea-advice"><span class="ea-label">${esc(label)}</span>${esc(text)}</p>`;
/** "Remedy": a simple repeatable practice. */
export const remedy = (label: string, text: string) => `<p class="ea-remedy"><span class="ea-label">${esc(label)}</span>${esc(text)}</p>`;

const tag = (l: Locale) => (l === "en" ? "en-GB" : l);

export function fmtDay(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "long", timeZone: "UTC" }).format(date);
}
export function fmtDayShort(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}
export function fmtBirth(birth: BirthInput, locale: Locale): string {
  const [y, m, d] = birth.date.split("-").map(Number);
  const date = new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)));
  return [date, birth.time, birth.place].filter(Boolean).join(" · ");
}
export function joinList(items: string[], locale: Locale): string {
  return new Intl.ListFormat(tag(locale), { style: "long", type: "conjunction" }).format(items);
}
export function ordinalHouse(n: number): string {
  return `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
}
