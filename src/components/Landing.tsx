import Link from "next/link";
import { Title } from "./Title";
import { Art } from "./Art";
import { getMessages, localePath, type Locale } from "@/i18n";
import { flowText, price } from "@/lib/page";
import type { ProductId } from "@/lib/products";
import { ReportFlow } from "./ReportFlow";

/** Shared layout of the three report landing pages: pitch on one side, form and checkout on the other. */
export function Landing({
  locale, kind, title, lead, offerTitle, includes, returnPath, note, art,
}: {
  locale: Locale;
  kind: Extract<ProductId, "year2027" | "portrait" | "couple">;
  title: string;
  lead: string;
  offerTitle: string;
  includes: string[];
  returnPath: string;
  note?: string;
  art?: { name: "astronomer" | "couple" | "portrait"; width: number; height: number };
}) {
  const m = getMessages(locale);
  return (
    <section className="hero">
      <div className="glow sun" aria-hidden="true" />
      <div className="wrap landing">
        <div className="landing-intro">
          <p className="kicker">{m.products[kind].name}</p>
          <h1><Title text={title} /></h1>
          <p className="lead">{lead}</p>
        </div>
        <div className="landing-flow">
          <ReportFlow kind={kind} locale={locale} text={flowText(locale)} returnPath={returnPath} />
        </div>
        <div className="landing-details">
          <p className="kicker" style={{ marginTop: 12 }}>{offerTitle}</p>
          <ul className="checks">
            {includes.map((i) => <li key={i}>{i}</li>)}
          </ul>
          <p className="price">{price(kind, locale)}<small>{m.checkout.inclVat}</small></p>
          <p className="muted small">{m.landing2027.delivery}{note ? ` ${note}` : ""}</p>
          <p><Link href={localePath(locale, `/sample/${kind}`)} prefetch={false}>{m.sample.link}</Link></p>
          {art ? <div className="art-wrap" style={{ marginTop: 18 }}><Art name={art.name} alt="" width={art.width} height={art.height} /></div> : null}
        </div>
      </div>
    </section>
  );
}
