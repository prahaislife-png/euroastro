import { notFound } from "next/navigation";
import { getContent } from "@/content";
import { formatPrice, getMessages, isLocale, type Locale } from "@/i18n";
import { PRODUCTS, type ProductId } from "./products";
import type { FlowText } from "@/components/ReportFlow";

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
    chart: m.chart, cancelled: m.checkout.cancelled,
  };
}
