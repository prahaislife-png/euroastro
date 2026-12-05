import type { Metadata } from "next";
import { Title } from "@/components/Title";
import { MapFlow } from "@/components/MapFlow";
import { getMessages, toLocale } from "@/i18n";
import { mapFlowText, pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/duo">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).duo;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/duo">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).duo;
  return (
    <section className="hero">
      <div className="glow sun" aria-hidden="true" />
      <div className="wrap">
        <p className="kicker">{getMessages(locale).nav.duo}</p>
        <h1><Title text={t.title} /></h1>
        <p className="lead">{t.lead}</p>
        <div style={{ marginTop: 24 }}>
          <MapFlow mode="duo" locale={locale} text={mapFlowText(locale, "/duo")} />
        </div>
      </div>
    </section>
  );
}
