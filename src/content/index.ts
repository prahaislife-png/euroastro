// The interpretation library. One folder per language; add "de" and "fr" next to "en".
import type { Locale } from "@/i18n/config";
import * as en from "./en";

export type Content = typeof en;
const libraries: Record<Locale, Content> = { en };

export function getContent(locale: Locale): Content {
  return libraries[locale] ?? en;
}
