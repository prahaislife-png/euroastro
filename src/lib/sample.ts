// Sample reports shown on the site. The people are invented; the reports are
// produced by the same builders as paid reports.
import type { Locale } from "@/i18n/config";
import type { BirthInput, OrderBirth } from "./birth";
import { REPORT_IDS, type ReportId } from "./products";
import { renderReport, type RenderedReport } from "./reports";

export const SAMPLE_A: BirthInput = {
  name: "Clara", date: "1991-03-14", time: "08:20", place: "Vienna, Austria", lat: 48.2082, lon: 16.3738, tz: "Europe/Vienna",
};
export const SAMPLE_B: BirthInput = {
  name: "Jonas", date: "1989-10-02", time: "17:45", place: "Hamburg, Germany", lat: 53.5511, lon: 9.9937, tz: "Europe/Berlin",
};

export const SAMPLE_REPORTS = REPORT_IDS;
/** Sales page each sample leads back to. */
export const SAMPLE_BUY_PATH: Record<ReportId, string> = { year2027: "/2027", map: "/map", portrait: "/portrait", couple: "/couple", move: "/move-to-europe" };

/** The Move to Europe sample uses an invented person born in India. */
export const SAMPLE_INDIA: BirthInput = {
  name: "Ananya", date: "1996-11-18", time: "07:25", place: "Pune, India", lat: 18.5204, lon: 73.8567, tz: "Asia/Kolkata",
};
export const samplePdfPath = (report: ReportId) => `/samples/euroastro-sample-${report}.pdf`;

export function sampleBirth(report: ReportId): OrderBirth {
  return report === "couple" ? { a: SAMPLE_A, b: SAMPLE_B } : { a: report === "move" ? SAMPLE_INDIA : SAMPLE_A };
}

const cache = new Map<string, RenderedReport>();
export function sampleReport(report: ReportId, locale: Locale): RenderedReport {
  const key = `${report}:${locale}`;
  let r = cache.get(key);
  if (!r) {
    r = renderReport(report, sampleBirth(report), locale);
    cache.set(key, r);
  }
  return r;
}
