import type { Metadata } from "next";
import { Suspense } from "react";
import { RedeemForm } from "@/components/GiftForms";
import { getContent } from "@/content";
import { fmt, getMessages, toLocale } from "@/i18n";
import { queryOne } from "@/lib/db";
import { getVoucherByCode } from "@/lib/gifts";
import { getOrder } from "@/lib/orders";
import { itemsReports } from "@/lib/products";

export const metadata: Metadata = { title: "Redeem your gift", robots: { index: false, follow: false } };

export default function Page({ params }: PageProps<"/[lang]/redeem/[code]">) {
  return (
    <section className="hero">
      <div className="wrap narrow">
        <Suspense fallback={<div className="spinner" role="status" aria-label="Loading" />}>
          <Redeem params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function Redeem({ params }: Pick<PageProps<"/[lang]/redeem/[code]">, "params">) {
  const { lang, code } = await params;
  const locale = toLocale(lang);
  const m = getMessages(locale), g = m.gift;
  const voucher = await getVoucherByCode(decodeURIComponent(code));
  const order = voucher ? await getOrder(voucher.order_id) : null;
  const problem = !voucher || !order ? g.invalid : voucher.redeemed_at ? g.redeemed : order.status !== "paid" ? g.notPaid : null;
  if (problem || !voucher || !order) {
    return (
      <>
        <h1>{g.redeemTitle}</h1>
        <p className="notice">{problem}</p>
      </>
    );
  }
  const buyer = await queryOne<{ name: string | null }>("SELECT name FROM customers WHERE id = $1", [order.customer_id]);
  const product = order.items[0]?.sku === "bundle" ? m.products.bundle.name : m.products[order.items[0].reports[0]].name;
  return (
    <>
      <p className="kicker">{m.nav.gift}</p>
      <h1>{g.redeemTitle}</h1>
      <p className="lead">{fmt(g.redeemLead, { from: buyer?.name ?? m.brand, product })}</p>
      {voucher.message ? <blockquote className="notice" style={{ margin: "0 0 20px" }}>{voucher.message}</blockquote> : null}
      <RedeemForm locale={locale} code={voucher.code} recipientName={voucher.recipient_name ?? ""}
        needsTime={itemsReports(order.items).includes("map")}
        text={{ gift: g, form: m.form, monthNames: getContent(locale).year.monthNames }} />
    </>
  );
}
