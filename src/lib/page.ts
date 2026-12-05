import { notFound } from "next/navigation";
import { getContent } from "@/content";
import { formatPrice, getMessages, isLocale, type Locale } from "@/i18n";
import { PRODUCTS, type ProductId } from "./products";
import type { FlowText } from "@/components/ReportFlow";
import type { MapFlowText } from "@/components/MapFlow";
import type { MoveText } from "@/components/MoveFlow";
import { euCityCount } from "./move";
import { localePath } from "@/i18n";

/** Resolves the [lang] route parameter, or renders the not-found page. */
export async function pageLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}

export function price(product: ProductId, locale: Locale): string {
  return formatPrice(PRODUCTS[product].priceCents, locale);
}

/** The strings the client-side order flow needs. */
export function flowText(locale: Locale): FlowText {
  const m = getMessages(locale);
  return {
    checkout: m.checkout, form: m.form, products: m.products, consent: m.consent.immediateDelivery,
    monthNames: getContent(locale).year.monthNames, landing2027: m.landing2027, landingCouple: m.landingCouple,
    chart: m.chart, cancelled: m.checkout.cancelled, unlock: m.unlock,
  };
}

export function mapFlowText(locale: Locale, returnPath: string): MapFlowText {
  const m = getMessages(locale), c = getContent(locale);
  return {
    checkout: m.checkout, form: m.form, products: m.products, consent: m.consent.immediateDelivery,
    monthNames: c.year.monthNames, map: m.map, duo: m.duo,
    themes: { love: c.themes.love.name, career: c.themes.career.name, rest: c.themes.rest.name, growth: c.themes.growth.name },
    cityBase: localePath(locale, "/city"), includes: m.map.includes, price: price("map", locale), result: m.result,
    duoPath: localePath(locale, "/duo"), returnPath: localePath(locale, returnPath),
    samplePath: localePath(locale, "/sample/map"), sampleLink: m.sample.link,
  };
}

export function moveText(locale: Locale): MoveText {
  const m = getMessages(locale), c = getContent(locale), t = c.move;
  return {
    checkout: m.checkout, form: m.form, products: m.products, consent: m.consent.immediateDelivery,
    monthNames: c.year.monthNames, unlock: m.unlock, result: m.result,
    t: {
      signalTitle: t.signalTitle, score: t.score, natalTitle: t.natalTitle, yearTitle: t.yearTitle, windowsTitle: t.windowsTitle,
      windowsNone: t.windowsNone, citiesTitle: t.citiesTitle, citiesIntro: t.citiesIntro.replace("{count}", String(euCityCount())),
      needsTime: t.needsTime, western: t.western, notAdvice: t.notAdvice, offerTitle: t.offerTitle, includes: t.includes,
      lineFor: t.lineFor, work: t.report.cityWork, home: t.report.cityHome, start: c.themes.growth.name, submit: t.submit,
    },
    price: price("move", locale), cityBase: localePath(locale, "/city"), samplePath: localePath(locale, "/sample/move"),
    sampleLink: m.sample.link, returnPath: localePath(locale, "/move-to-europe"),
  };
}
