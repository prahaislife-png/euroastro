import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderPoller } from "@/components/OrderPoller";
import { fmt, getMessages, toLocale, type Locale } from "@/i18n";
import { env } from "@/lib/env";
import { buildChart, risingSign } from "@/lib/engine/chart";
import { getOrder, getOrderReports } from "@/lib/orders";
import { itemsReports } from "@/lib/products";
import { REPORT_CSS } from "@/lib/reports/styles";
import { isUuid, verifyToken } from "@/lib/tokens";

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
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  const locale: Locale = toLocale(lang);
  const m = getMessages(locale), o = m.order;

  const order = isUuid(id) && verifyToken("order", id, token) ? await getOrder(id) : null;
  if (!order) return <Message title={o.metaTitle} text={o.notFound} />;
  const number = `#${order.number}`;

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
            <a className="btn" href={`/api/order/${id}/pdf/${r.product}?t=${encodeURIComponent(token)}`}>{o.pdf}</a>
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
