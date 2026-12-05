import type { Metadata } from "next";
import { Art } from "@/components/Art";
import { MoveFlow } from "@/components/MoveFlow";
import { Title } from "@/components/Title";
import { getContent } from "@/content";
import { toLocale } from "@/i18n";
import { moveText, pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/move-to-europe">): Promise<Metadata> {
  const t = getContent(toLocale((await params).lang)).move;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/move-to-europe">) {
  const locale = await pageLocale(params);
  const t = getContent(locale).move;
  return (
    <section className="hero">
      <div className="glow sun" aria-hidden="true" />
      <div className="wrap landing">
        <div className="landing-intro">
          <p className="kicker">{t.kicker}</p>
          <h1><Title text={t.title} /></h1>
          <p className="lead">{t.lead}</p>
        </div>
        <div className="landing-flow">
          <MoveFlow locale={locale} text={moveText(locale)} />
        </div>
        <div className="landing-details">
          <div className="art-wrap"><Art name="traveller" alt="" width={960} height={768} className="wide" eager /></div>
          <p className="muted small">{t.notAdvice}</p>
        </div>
      </div>
    </section>
  );
}
