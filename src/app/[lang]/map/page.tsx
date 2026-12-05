import type { Metadata } from "next";
import { Title } from "@/components/Title";
import { MapFlow } from "@/components/MapFlow";
import Link from "next/link";
import { getMessages, localePath, toLocale } from "@/i18n";
import { mapFlowText, pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/map">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).map;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/map">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).map;
  return (
    <section className="hero">
      <div className="glow sun" aria-hidden="true" />
      <div className="wrap">
        <p className="kicker">{getMessages(locale).nav.map}</p>
        <h1><Title text={t.title} /></h1>
        <p className="lead">{t.lead}</p>
        <p><Link href={localePath(locale, "/sample/map")} prefetch={false}>{getMessages(locale).sample.link}</Link></p>
        <div style={{ marginTop: 24 }}>
          <MapFlow mode="single" locale={locale} text={mapFlowText(locale, "/map")} />
        </div>
      </div>
    </section>
  );
}
