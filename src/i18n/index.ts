import type { Locale } from "./config";
import { en, type Messages } from "./messages/en";

const dictionaries: Record<Locale, Messages> = { en };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? en;
}

/** Fills {placeholders} in a message. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function formatPrice(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export type { Messages };
export { locales, defaultLocale, isLocale, toLocale, type Locale } from "./config";
