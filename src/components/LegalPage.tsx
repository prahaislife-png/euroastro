import { getContent } from "@/content";
import { getMessages, type Locale } from "@/i18n";
import { BUSINESS } from "@/lib/business";

/** Renders one of the legal pages, filling in the business details (or a visible blank). */
export function LegalPageView({ locale, page }: { locale: Locale; page: "terms" | "privacy" | "withdrawal" | "imprint" }) {
  const m = getMessages(locale);
  const doc = getContent(locale).legal[page];
  const blank = m.legal.missing;
  const vars: Record<string, string> = {
    name: BUSINESS.name ?? blank, address: BUSINESS.address ?? blank, country: BUSINESS.country ?? blank,
    registration: BUSINESS.registrationNumber ?? blank, vat: BUSINESS.vatNumber ?? blank,
    email: BUSINESS.email, website: BUSINESS.website,
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
  return (
    <section className="hero">
      <div className="wrap narrow prose">
        <h1>{doc.title}</h1>
        <p className="notice">{m.legal.review}</p>
        <p className="lead">{fill(doc.intro)}</p>
        {doc.sections.map((s) => (
          <div key={s.heading}>
            <h2>{s.heading}</h2>
            {s.paragraphs?.map((p) => <p key={p}>{fill(p)}</p>)}
            {s.list ? <ul>{s.list.map((li) => <li key={li}>{fill(li)}</li>)}</ul> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
