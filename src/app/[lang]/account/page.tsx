import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountForm } from "@/components/GiftForms";
import { fmt, getMessages, toLocale, type Locale } from "@/i18n";
import { query } from "@/lib/db";
import { giftOrderUrl, orderUrl } from "@/lib/emails";
import { itemsReports, type OrderItem } from "@/lib/products";
import { readSession } from "@/lib/session";

export const metadata: Metadata = { title: "My reports", robots: { index: false, follow: false } };

export default function Page({ params }: PageProps<"/[lang]/account">) {
  return (
    <section className="hero">
      <div className="wrap narrow">
        <Suspense fallback={<div className="spinner" role="status" aria-label="Loading" />}>
          <Account params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function Account({ params }: Pick<PageProps<"/[lang]/account">, "params">) {
  const locale: Locale = toLocale((await params).lang);
  const m = getMessages(locale), t = m.account;
  const customerId = await readSession();
  if (!customerId) {
    return (
      <>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <AccountForm locale={locale} t={t} f={m.form} />
      </>
    );
  }
  // Own purchases (gifts given are listed too) and gifts received.
  const orders = await query<{ id: string; number: string; items: OrderItem[]; paid_at: Date | null; received: boolean }>(
    `SELECT o.id, o.number, o.items, o.paid_at, false AS received FROM orders o
      WHERE o.customer_id = $1 AND o.status IN ('paid','fulfilled')
     UNION ALL
     SELECT o.id, o.number, o.items, o.paid_at, true AS received FROM orders o JOIN vouchers v ON v.order_id = o.id
      WHERE v.recipient_customer_id = $1 AND o.status IN ('paid','fulfilled')
     ORDER BY paid_at DESC NULLS LAST`,
    [customerId],
  );
  const date = (d: Date | null) => (d ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long" }).format(d) : "");
  return (
    <>
      <h1>{t.title}</h1>
      <h2>{t.ordersTitle}</h2>
      {orders.length === 0 ? <p>{t.none}</p> : (
        <div className="stack">
          {orders.map((o) => (
            <div className="card" key={`${o.id}-${o.received}`} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h3 style={{ margin: 0 }}>{itemsReports(o.items).map((r) => m.products[r].name).join(", ")}</h3>
                <p className="muted small" style={{ margin: 0 }}>{fmt(t.orderLine, { number: `#${o.number}`, date: date(o.paid_at) })}</p>
              </div>
              <a className="btn secondary" href={o.received ? giftOrderUrl(o.id, locale) : orderUrl(o.id, locale)}>{t.open}</a>
            </div>
          ))}
        </div>
      )}
      <form method="post" action={`/api/account/logout?l=${locale}`} style={{ marginTop: 24 }}>
        <button className="linkbtn" type="submit">{t.signOut}</button>
      </form>
    </>
  );
}
