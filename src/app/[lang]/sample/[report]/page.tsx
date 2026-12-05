import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmt, getMessages, isLocale, locales, localePath, toLocale } from "@/i18n";
import { isReportId } from "@/lib/products";
import { fmtBirth } from "@/lib/reports/html";
import { REPORT_CSS } from "@/lib/reports/styles";
import { SAMPLE_A, SAMPLE_B, SAMPLE_BUY_PATH, SAMPLE_INDIA, SAMPLE_REPORTS, samplePdfPath, sampleReport } from "@/lib/sample";
import { price } from "@/lib/page";

// Fully prerendered: a sample is public by design and the same for everyone.
export const instant = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => SAMPLE_REPORTS.map((report) => ({ lang, report })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/sample/[report]">): Promise<Metadata> {
  const { lang, report } = await params;
  if (!isReportId(report)) return {};
  const m = getMessages(toLocale(lang));
  const name = m.products[report].name;
  return { title: fmt(m.sample.title, { report: name }), description: fmt(m.sample.metaDescription, { report: name }) };
}

export default async function Page({ params }: PageProps<"/[lang]/sample/[report]">) {
  const { lang, report } = await params;
  if (!isLocale(lang) || !isReportId(report)) notFound();
  const locale = lang;
  const m = getMessages(locale), t = m.sample;
  const name = m.products[report].name;
  const person = (b: typeof SAMPLE_A) => fmt(t.who, { name: b.name, birth: fmtBirth(b, locale) });
  const who = report === "couple" ? fmt(t.whoCouple, { a: person(SAMPLE_A), b: person(SAMPLE_B) }) : person(report === "move" ? SAMPLE_INDIA : SAMPLE_A);
  const buy = localePath(locale, SAMPLE_BUY_PATH[report]);
  const cta = fmt(t.cta, { report: name });
  return (
    <section className="section">
      <style dangerouslySetInnerHTML={{ __html: REPORT_CSS }} />
      <div className="wrap narrow">
        <p className="kicker">{t.kicker}</p>
        <h1 style={{ fontSize: "2rem" }}>{fmt(t.title, { report: name })}</h1>
        <p className="notice">{fmt(t.notice, { who })}</p>
        <div className="btn-row no-print" style={{ marginBottom: 24 }}>
          <Link className="btn" href={buy} prefetch={false}>{cta} {"·"} {price(report, locale)}</Link>
          <a className="btn secondary" href={samplePdfPath(report)}>{t.pdf}</a>
        </div>
        <div className="report-shell" dangerouslySetInnerHTML={{ __html: sampleReport(report, locale).body }} />
        <div className="panel no-print center">
          <h2>{cta}</h2>
          <p className="muted">{m.products[report].short} {m.landing2027.delivery}</p>
          <Link className="btn" href={buy} prefetch={false}>{cta} {"·"} {price(report, locale)}</Link>
          <p className="small" style={{ margin: "18px 0 0" }}>
            {t.others}:{" "}
            {SAMPLE_REPORTS.filter((r) => r !== report).map((r, i) => (
              <span key={r}>{i ? ", " : ""}<Link href={localePath(locale, `/sample/${r}`)} prefetch={false}>{m.products[r].name}</Link></span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
