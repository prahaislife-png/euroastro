import type { OrderBirth } from "../birth";
import type { ReportId } from "../products";
import type { Locale } from "@/i18n/config";
import { PRINT_CSS, REPORT_CSS } from "./styles";
import { buildYear2027 } from "./year2027";
import { buildPortrait } from "./portrait";
import { buildCouple } from "./couple";
import { buildMap } from "./map";
import { buildMove } from "./move";
import { esc } from "./html";

export type RenderedReport = {
  title: string;
  /** HTML fragment: shown on the order page and wrapped into the PDF document. */
  body: string;
};

/** Builds a paid report. Runs on the server only, and only after payment. */
export function renderReport(product: ReportId, birth: OrderBirth, locale: Locale): RenderedReport {
  switch (product) {
    case "year2027": return buildYear2027(birth.a, locale);
    case "portrait": return buildPortrait(birth.a, locale);
    case "map": return buildMap(birth.a, locale);
    case "move": return buildMove(birth.a, locale);
    case "couple":
      if (!birth.b) throw new Error("Couple report needs two people");
      return buildCouple(birth.a, birth.b, locale);
  }
}

/** Standalone printable document for the PDF: fonts and styles are embedded. */
export function wrapReportDocument(report: RenderedReport, locale: Locale): string {
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${esc(report.title)}</title><style>${REPORT_CSS}${PRINT_CSS}</style></head><body>${report.body}</body></html>`;
}
