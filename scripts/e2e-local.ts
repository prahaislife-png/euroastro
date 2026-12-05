// Local end-to-end run without Stripe: pending order -> signed webhook -> reports, PDFs, email.
// Usage (dev server running, .env.local loaded): npx tsx scripts/e2e-local.ts <product> [addon]
import Stripe from "stripe";
import { createPendingOrder } from "../src/lib/orders";
import { buildItems, itemsTotal } from "../src/lib/products";
import { query } from "../src/lib/db";
import { signToken } from "../src/lib/tokens";

const a = { name: "Anna", date: "1990-07-15", time: "14:30", place: "Prague, Czechia", lat: 50.0755, lon: 14.4378, tz: "Europe/Prague" };
const b = { name: "Tomás", date: "1988-03-02", time: null, place: "Lisbon, Portugal", lat: 38.72, lon: -9.14, tz: "Europe/Lisbon" };
const [product, addon] = process.argv.slice(2).filter((x) => !x.startsWith("--"));
(async () => {
  const items = buildItems(product as never, (addon || null) as never);
  const t0 = Date.now();
  const { orderId } = await createPendingOrder({
    email: "delivered@resend.dev", name: "Anna", locale: "en", items, birth: product === "couple" ? { a, b } : { a },
    amountTotalCents: itemsTotal(items), consentWording: "I want my report now, and I understand that I lose my 14-day right to withdraw once it is delivered.",
  });
  const event = {
    id: `evt_test_${Date.now()}`, object: "event", type: "checkout.session.completed", api_version: "2025-01-01", created: Math.floor(Date.now() / 1000),
    data: { object: { id: `cs_test_${Date.now()}`, object: "checkout.session", client_reference_id: orderId, payment_status: "paid", payment_intent: `pi_test_${Date.now()}`, amount_total: itemsTotal(items), total_details: { amount_tax: Math.round(itemsTotal(items) * 21 / 121) } } },
  };
  const payload = JSON.stringify(event);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
  const res = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": header }, body: payload });
  console.log("webhook", res.status, await res.text(), "total ms", Date.now() - t0);
  const order = await query("SELECT status, number, paid_at IS NOT NULL AS paid, fulfilled_at IS NOT NULL AS fulfilled, email_sent_at IS NOT NULL AS emailed, tax_cents FROM orders WHERE id=$1", [orderId]);
  const reports = await query("SELECT product, status, length(html) AS html, length(pdf) AS pdf, error FROM reports WHERE order_id=$1", [orderId]);
  const consent = await query("SELECT kind, given_at FROM consents WHERE order_id=$1", [orderId]);
  console.log(JSON.stringify({ order, reports, consent }));
  console.log("URL", `http://localhost:3000/order/${orderId}?t=${signToken("order", orderId)}`);
  // Replay: must be idempotent.
  const again = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": header }, body: payload });
  console.log("replay", again.status, await again.text());
  if (process.argv.includes("--refund")) {
    // A full refund in Stripe arrives as charge.refunded: the order loses access to its reports.
    const refund = JSON.stringify({
      id: `evt_test_refund_${Date.now()}`, object: "event", type: "charge.refunded",
      data: { object: { id: `ch_test_${Date.now()}`, object: "charge", refunded: true, payment_intent: event.data.object.payment_intent } },
    });
    const sig = Stripe.webhooks.generateTestHeaderString({ payload: refund, secret: process.env.STRIPE_WEBHOOK_SECRET! });
    const r = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": sig }, body: refund });
    const after = await query("SELECT status, refunded_at IS NOT NULL AS refunded FROM orders WHERE id=$1", [orderId]);
    const token = signToken("order", orderId);
    const page = await fetch(`http://localhost:3000/order/${orderId}?t=${token}`).then((x) => x.text());
    const pdf = await fetch(`http://localhost:3000/api/order/${orderId}/pdf/${items[0].reports[0]}?t=${token}`);
    console.log("refund webhook", r.status, JSON.stringify(after), "| page shows report:", page.includes("ea-report"), "| page says refunded:", page.includes("refunded"), "| pdf:", pdf.status);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
