import type { OrderBirth } from "../birth";
import type { ReportId } from "../products";
import type { Locale } from "@/i18n/config";

export type RenderedReport = {
  title: string;
  /** HTML fragment: shown on the order page and wrapped into the PDF document. */
  body: string;
};

/**
 * Builds a paid report. Runs on the server only, and only after payment.
 * TODO: filled in from the prototype's engine and content library.
 */
export function renderReport(product: ReportId, birth: OrderBirth, locale: Locale): RenderedReport {
  void birth;
  void locale;
  throw new Error(`Report "${product}" is not implemented yet`);
}

/** Standalone printable document for the PDF. */
export function wrapReportDocument(report: RenderedReport, locale: Locale): string {
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${report.title}</title></head><body>${report.body}</body></html>`;
}
