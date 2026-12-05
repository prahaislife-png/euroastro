import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderPoller } from "@/components/OrderPoller";
import { fmt, getMessages, toLocale, type Locale } from "@/i18n";
import { env } from "@/lib/env";
import { buildChart, risingSign } from "@/lib/engine/chart";
import { getOrder, getOrderReports } from "@/lib/orders";
import { itemsReports } from "@/lib/products";
import { REPORT_CSS } from "@/lib/reports/styles";
import { orderAccess } from "@/lib/tokens";
import { getVoucherByOrder } from "@/lib/gifts";
import { redeemUrl } from "@/lib/emails";
import { queryOne } from "@/lib/db";
import { PrintButton } from "@/components/GiftForms";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

export default function Page({ params, searchParams }: PageProps<"/[lang]/order/[id]">) {
  return (
    <section className="section">
      <div className="wrap narrow">
        <Suspense fallback={<div className="spinner" role="status" aria-label="Loading" />}>
          <OrderView params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

function Message({ title, text, spinner }: { title: string; text: string; spinner?: boolean }) {
  return (
    <div className="panel" role="status">
      {spinner ? <div className="spinner" aria-hidden="true" /> : null}
      <h1 style={{ fontSize: "1.8rem" }}>{title}</h1>
      <p className="lead" style={{ margin: 0 }}>{text}</p>
    </div>
  );
}

async function OrderView({ params, searchParams }: Pick<PageProps<"/[lang]/order/[id]">, "params" | "searchParams">) {
  const { lang, id } = await params;
  const sp = await searchParams;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  const access = orderAccess(id, { t: str(sp.t), g: str(sp.g) });
  // Ready-made query string for links back to this order: the buyer's or the gift recipient's key.
  const token = access === "recipient" ? `g=${encodeURIComponent(str(sp.g)!)}` : `t=${encodeURIComponent(str(sp.t) ?? "")}`;
  const locale: Locale = toLocale(lang);
  const m = getMessages(locale), o = m.order;

  const order = access ? await getOrder(id) : null;
  if (!order) return <Message title={o.metaTitle} text={o.notFound} />;
  const number = `#${order.number}`;
  const voucher = await getVoucherByOrder(id);

  if (order.status === "refunded") return <Message title={o.refundedTitle} text={o.refundedText} />;
  if (order.status === "expired") return <Message title={o.expiredTitle} text={o.expiredText} />;
  if (order.status === "pending") {
    return (
      <>
        <Message title={o.pendingTitle} text={o.pendingText} spinner />
        <OrderPoller orderId={id} token={token} status="pending" />
      </>
    );
  }
  // Gift orders: the buyer sees the voucher card, never the recipient's reports.
  if (voucher && (access === "buyer" || !voucher.redeemed_at)) {
    if (access !== "buyer") return <Message title={o.metaTitle} text={o.notFound} />;
    const g = m.gift;
    const product = order.items[0]?.sku === "bundle" ? m.products.bundle.name : m.products[order.items[0].reports[0]].name;
    const buyer = await queryOne<{ name: string | null }>("SELECT name FROM customers WHERE id = $1", [order.customer_id]);
    const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${voucher.deliver_on}T00:00:00Z`));
    const link = redeemUrl(voucher.code, locale);
    return (
      <>
        <div className="no-print">
          <p className="kicker">{m.brand}</p>
          <h1 style={{ fontSize: "2rem" }}>{g.paidTitle}</h1>
          <p className="lead">{voucher.redeemed_at ? g.redeemed : fmt(g.paidText, { recipient: voucher.recipient_name ?? "", date })}</p>
          <p><PrintButton label={g.print} /></p>
        </div>
        <div className="gift-card">
          <p className="kicker">{m.brand}</p>
          <h2>{fmt(g.cardTitle, { name: voucher.recipient_name ?? "" })}</h2>
          {buyer?.name ? <p className="muted">{fmt(g.cardFrom, { name: buyer.name })}</p> : null}
          {voucher.message ? <blockquote>{voucher.message}</blockquote> : null}
          <p>{fmt(g.cardText, { product })}</p>
          <p className="small muted" style={{ marginBottom: 2 }}>{g.cardRedeem}</p>
          <p style={{ wordBreak: "break-all", fontWeight: 600 }}>{link.replace(/^https?:\/\//, "")}</p>
          <p className="small muted" style={{ marginBottom: 2 }}>{g.cardCode}</p>
          <p className="gift-code">{voucher.code}</p>
        </div>
      </>
    );
  }

  const reports = await getOrderReports(id);
  const wanted = itemsReports(order.items);
  const ready = reports.filter((r) => r.status === "ready" && r.html);
  if (order.status === "paid" || ready.length < wanted.length) {
    const failed = reports.some((r) => r.status === "failed");
    return (
      <>
        <Message title={o.preparingTitle} text={failed ? o.failed : o.preparingText} spinner={!failed} />
        <OrderPoller orderId={id} token={token} status={order.status === "paid" ? "paid" : "preparing"} />
      </>
    );
  }

  let share: string | null = null;
  if (order.birth) {
    const chart = buildChart(order.birth.a);
    const rising = risingSign(chart);
    share = `/api/share-card?${new URLSearchParams({
      name: order.birth.a.name, sun: chart.planets.sun.sign,
      ...(chart.moonSignUncertain ? {} : { moon: chart.planets.moon.sign }), ...(rising ? { rising } : {}), locale,
    })}`;
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: REPORT_CSS }} />
      <p className="kicker">{m.brand}</p>
      <h1 style={{ fontSize: "2rem" }}>{fmt(o.title, { number })}</h1>
      <p className="lead">{ready.length > 1 ? o.readyLead : o.readyLeadOne}</p>
      {ready.length > 1 ? (
        <nav className="btn-row no-print" aria-label={o.jump} style={{ marginBottom: 24 }}>
          {ready.map((r) => <a key={r.product} className="btn secondary" href={`#${r.product}`}>{m.products[r.product].name}</a>)}
        </nav>
      ) : null}
      {ready.map((r) => (
        <article key={r.product} id={r.product} style={{ scrollMarginTop: 16, marginTop: 28 }}>
          <div className="report-bar no-print">
            <h2 style={{ margin: 0, fontSize: "1.3rem" }}>{m.products[r.product].name}</h2>
            <a className="btn" href={`/api/order/${id}/pdf/${r.product}?${token}`}>{o.pdf}</a>
          </div>
          <div className="report-shell" dangerouslySetInnerHTML={{ __html: r.html! }} />
        </article>
      ))}
      <div className="no-print">
        {share ? <p><a className="btn secondary" href={share} download="euroastro-three-signs.png">{o.share}</a></p> : null}
        <p className="muted small">{fmt(o.help, { email: env.ownerEmail })}</p>
      </div>
    </>
  );
}
