import type { Metadata } from "next";
import { Title, plainTitle } from "@/components/Title";
import { ChartFlow } from "@/components/ChartFlow";
import { getContent } from "@/content";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale, price } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/chart">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).chart;
  return { title: plainTitle(t.title), description: t.lead };
}

export default async function Page({ params }: PageProps<"/[lang]/chart">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale);
  return (
    <section className="hero">
      <div className="glow sun" aria-hidden="true" />
      <div className="wrap narrow">
        <p className="kicker">{m.nav.chart}</p>
        <h1><Title text={m.chart.title} /></h1>
        <p className="lead">{m.chart.lead}</p>
        <div style={{ marginTop: 24 }}>
          <ChartFlow locale={locale} text={{
            form: m.form, chart: m.chart, products: m.products, monthNames: getContent(locale).year.monthNames, unlock: m.unlock, result: m.result,
            prices: { portrait: price("portrait", locale), year2027: price("year2027", locale), map: price("map", locale) },
            paths: { portrait: localePath(locale, "/portrait"), year2027: localePath(locale, "/2027"), map: localePath(locale, "/map") },
          }} />
        </div>
      </div>
    </section>
  );
}
