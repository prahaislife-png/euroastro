import Link from "next/link";
import { LiveSky } from "@/components/LiveSky";
import { Orb } from "@/components/Sky";
import { Title } from "@/components/Title";
import { fmt, formatPrice, getMessages, localePath } from "@/i18n";
import { pageLocale, price } from "@/lib/page";
import { PRODUCTS } from "@/lib/products";
import { SAMPLE_A } from "@/lib/sample";
import { buildChart } from "@/lib/engine/chart";
import { europeMapSvg } from "@/lib/reports/svg";

const CARDS = [
  { id: "year2027", href: "/2027", orbs: ["saturn", "jupiter", "sun"] },
  { id: "map", href: "/map", orbs: ["venus", "jupiter", "moon"] },
  { id: "portrait", href: "/portrait", orbs: ["sun", "moon", "asc"] },
  { id: "couple", href: "/couple", orbs: ["venus", "mars"] },
] as const;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale), h = m.home;
  const full = PRODUCTS.map.priceCents + PRODUCTS.year2027.priceCents + PRODUCTS.portrait.priceCents;
  const sampleMap = europeMapSvg(buildChart(SAMPLE_A), [], h.mapTitle, "dark");
  return (
    <>
      <section className="hero">
        <div className="glow sun" aria-hidden="true" />
        <div className="wrap hero-home">
          <div>
            <p className="kicker">{m.brand} {"·"} {h.kicker}</p>
            <h1><Title text={h.title} /></h1>
            <p className="lead">{h.lead}</p>
            <div className="btn-row">
              <Link className="btn" href={localePath(locale, "/chart")}>{h.ctaChart}</Link>
              <Link className="btn secondary" href={localePath(locale, "/2027")}>{h.cta2027}</Link>
            </div>
          </div>
          <LiveSky locale={locale} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">{h.productsKicker}</p>
          <h2><Title text={h.productsTitle} /></h2>
          <p className="lead">{h.productsLead}</p>
          <div className="cells four" style={{ marginTop: 32 }}>
            {CARDS.map((c, i) => (
              <Link key={c.id} className="cell" href={localePath(locale, c.href)} prefetch={false}>
                <p className="label"><span>0{i + 1}</span><span>{price(c.id, locale)}</span></p>
                <div className="orbs">{c.orbs.map((o) => <Orb key={o} planet={o} />)}</div>
                <h3>{m.products[c.id].name}</h3>
                <p className="muted" style={{ margin: 0 }}>{m.products[c.id].short}</p>
              </Link>
            ))}
          </div>
          <div className="cells" style={{ marginTop: 16 }}>
            <div className="cell" style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h3 style={{ fontSize: "1.3rem" }}>{h.bundleTitle}</h3>
                <p className="muted" style={{ margin: 0 }}>{h.bundleText} {fmt(h.bundleSave, { price: price("bundle", locale), full: formatPrice(full, locale) })}.</p>
              </div>
              <Link className="btn gold" href={localePath(locale, "/map") + "#order"} prefetch={false}>{m.products.bundleShort} {price("bundle", locale)}</Link>
            </div>
          </div>
          <p className="small muted" style={{ margin: "18px 0 0" }}>
            {m.sample.link}:{" "}
            {CARDS.map((c, i) => (
              <span key={c.id}>{i ? ", " : ""}<Link href={localePath(locale, `/sample/${c.id}`)} prefetch={false}>{m.products[c.id].name}</Link></span>
            ))}
          </p>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap split">
          <div>
            <p className="kicker">{m.nav.map}</p>
            <h2><Title text={h.mapTitle} /></h2>
            <p className="lead">{h.mapText}</p>
            <div className="btn-row">
              <Link className="btn" href={localePath(locale, "/map")} prefetch={false}>{h.mapCta}</Link>
              <Link className="btn secondary" href={localePath(locale, "/sample/map")} prefetch={false}>{m.sample.link}</Link>
            </div>
          </div>
          <div>
            <div className="map-frame" dangerouslySetInnerHTML={{ __html: sampleMap }} />
            <p className="small muted" style={{ marginTop: 10 }}>{h.mapCaption}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="kicker">{h.howKicker}</p>
          <h2><Title text={h.howTitle} /></h2>
          <div className="cells three steps" style={{ marginTop: 28 }}>
            {h.how.map((s, i) => (
              <div className="cell" key={s.title}>
                <p className="label"><span>0{i + 1}</span></p>
                <h3 style={{ fontSize: "1.35rem" }}>{s.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{s.text}</p>
              </div>
            ))}
          </div>
          <div className="cells two" style={{ marginTop: 16 }}>
            <div className="cell">
              <p className="label"><span>{h.accuracyLabel}</span></p>
              <p style={{ fontFamily: "var(--serif)", fontSize: "3.4rem", lineHeight: 1, margin: "0 0 12px", letterSpacing: "-0.03em" }}>0.01{"°"}</p>
              <p className="muted" style={{ margin: 0 }}>{h.accuracy}</p>
            </div>
            <div className="cell">
              <p className="label"><span>{h.privacyLabel}</span></p>
              <p style={{ fontFamily: "var(--serif)", fontSize: "3.4rem", lineHeight: 1, margin: "0 0 12px", letterSpacing: "-0.03em" }}>0</p>
              <p className="muted" style={{ margin: 0 }}>{h.privacy}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap narrow faq">
          <p className="kicker">{h.faqKicker}</p>
          <h2><Title text={h.faqTitle} /></h2>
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
