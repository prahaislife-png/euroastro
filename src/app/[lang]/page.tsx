import Link from "next/link";
import { fmt, getMessages, localePath } from "@/i18n";
import { pageLocale, price } from "@/lib/page";
import { PRODUCTS } from "@/lib/products";
import { formatPrice } from "@/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale), h = m.home;
  const cards = [
    { id: "year2027", href: "/2027" }, { id: "map", href: "/map" }, { id: "portrait", href: "/portrait" }, { id: "couple", href: "/couple" },
  ] as const;
  const full = PRODUCTS.map.priceCents + PRODUCTS.year2027.priceCents + PRODUCTS.portrait.priceCents;
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="kicker">{m.brand}</p>
          <h1>{h.title}</h1>
          <p className="lead">{h.lead}</p>
          <div className="btn-row">
            <Link className="btn" href={localePath(locale, "/chart")}>{h.ctaChart}</Link>
            <Link className="btn secondary" href={localePath(locale, "/2027")}>{h.cta2027}</Link>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <h2>{h.productsTitle}</h2>
          <p className="lead">{h.productsLead}</p>
          <div className="grid four" style={{ marginTop: 24 }}>
            {cards.map((c) => (
              <Link key={c.id} className="card link" href={localePath(locale, c.href)} prefetch={false}>
                <h3>{m.products[c.id].name}</h3>
                <p className="muted">{m.products[c.id].short}</p>
                <p className="price">{price(c.id, locale)}<small>{h.inclVat}</small></p>
              </Link>
            ))}
          </div>
          <p className="small" style={{ margin: "14px 0 0" }}>
            {m.sample.link}:{" "}
            {cards.map((c, i) => (
              <span key={c.id}>{i ? ", " : ""}<Link href={localePath(locale, `/sample/${c.id}`)} prefetch={false}>{m.products[c.id].name}</Link></span>
            ))}
          </p>
          <div className="card" style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h3>{h.bundleTitle}</h3>
              <p className="muted" style={{ margin: 0 }}>{h.bundleText} {fmt(h.bundleSave, { price: price("bundle", locale), full: formatPrice(full, locale) })}.</p>
            </div>
            <Link className="btn secondary" href={localePath(locale, "/map") + "#order"} prefetch={false}>{m.products.bundleShort} {price("bundle", locale)}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{h.howTitle}</h2>
          <div className="grid three steps" style={{ marginTop: 20 }}>
            {h.how.map((s) => (
              <div className="card" key={s.title}>
                <h3>{s.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap split">
          <div>
            <h2>{h.mapTitle}</h2>
            <p className="lead">{h.mapText}</p>
            <div className="btn-row">
              <Link className="btn gold" href={localePath(locale, "/map")} prefetch={false}>{h.mapCta}</Link>
            </div>
          </div>
          <div>
            <h2>{h.accuracyTitle}</h2>
            <p className="lead">{h.accuracy}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow faq">
          <h2>{h.faqTitle}</h2>
          {h.faq.map((q) => (
            <details key={q.q}>
              <summary>{q.q}</summary>
              <p>{q.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
