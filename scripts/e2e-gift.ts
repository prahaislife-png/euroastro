// Local end-to-end run of the gift flow without Stripe.
// Usage (dev server running, .env.local loaded): npx tsx scripts/e2e-gift.ts
import Stripe from "stripe";
import { createPendingOrder } from "../src/lib/orders";
import { buildItems, itemsTotal } from "../src/lib/products";
import { query } from "../src/lib/db";
import { newVoucherCode } from "../src/lib/gifts";
import { signToken } from "../src/lib/tokens";
import { loginLinkToken } from "../src/lib/session";

const base = "http://localhost:3000";
const post = async (path: string, body: unknown) => {
  const res = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: res.status, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
};
(async () => {
  const items = buildItems("portrait", null);
  const code = newVoucherCode();
  const { orderId, customerId } = await createPendingOrder({
    email: "delivered+buyer@resend.dev", name: "Marta", locale: "en", items, birth: null, amountTotalCents: itemsTotal(items),
    consentWording: "gift consent", consentKind: "gift_voucher_waiver",
    voucher: { code, recipientName: "Jonas", recipientEmail: "delivered+recipient@resend.dev", message: "Happy birthday!", deliverOn: new Date().toISOString().slice(0, 10) },
  });
  const event = {
    id: `evt_test_${Date.now()}`, object: "event", type: "checkout.session.completed",
    data: { object: { id: `cs_test_${Date.now()}`, object: "checkout.session", client_reference_id: orderId, payment_status: "paid", payment_intent: `pi_test_${Date.now()}`, amount_total: itemsTotal(items), total_details: { amount_tax: 156 } } },
  };
  const payload = JSON.stringify(event);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
  const hook = await fetch(`${base}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": header }, body: payload });
  console.log("1 webhook", hook.status);
  console.log("2 voucher", JSON.stringify(await query("SELECT buyer_emailed_at IS NOT NULL AS buyer_mailed, delivered_at IS NOT NULL AS delivered, redeemed_at IS NOT NULL AS redeemed FROM vouchers WHERE order_id=$1", [orderId])));
  const buyerPage = await fetch(`${base}/order/${orderId}?t=${signToken("order", orderId)}`).then((r) => r.text());
  console.log("3 buyer page shows card:", buyerPage.includes(code), "| redeem page ok:", (await fetch(`${base}/redeem/${code}`).then((r) => r.text())).includes("Redeem your gift"));
  const noTime = await post("/api/redeem", { code, email: "x", a: {} });
  console.log("4 redeem with bad input:", noTime.status, noTime.data.error);
  const redeem = await post("/api/redeem", { code, email: "delivered+recipient@resend.dev", a: { name: "Jonas", date: "1995-11-02", time: "08:10", place: "Vienna, Austria", lat: 48.2082, lon: 16.3738, tz: "Europe/Vienna" } });
  console.log("5 redeem:", redeem.status, String(redeem.data.url ?? redeem.data.error).replace(/\?g=.*/, "?g=..."));
  console.log("6 state", JSON.stringify(await query("SELECT o.status, o.email_sent_at IS NOT NULL AS mailed, (SELECT count(*)::int FROM reports r WHERE r.order_id=o.id AND r.status='ready') AS reports FROM orders o WHERE o.id=$1", [orderId])));
  const g = signToken("gift", orderId);
  const recipientPage = await fetch(`${base}/order/${orderId}?g=${g}`).then((r) => r.text());
  const buyerAfter = await fetch(`${base}/order/${orderId}?t=${signToken("order", orderId)}`).then((r) => r.text());
  console.log("7 recipient sees report:", recipientPage.includes("ea-report"), "| buyer sees report:", buyerAfter.includes("ea-report"));
  const pdfR = await fetch(`${base}/api/order/${orderId}/pdf/portrait?g=${g}`), pdfB = await fetch(`${base}/api/order/${orderId}/pdf/portrait?t=${signToken("order", orderId)}`);
  console.log("8 pdf recipient:", pdfR.status, "| pdf buyer:", pdfB.status);
  const again = await post("/api/redeem", { code, email: "delivered+recipient@resend.dev", a: { name: "Jonas", date: "1995-11-02", time: "08:10", place: "Vienna", lat: 48.2, lon: 16.37, tz: "Europe/Vienna" } });
  console.log("9 redeem twice:", again.status, again.data.error);

  // Sign-in link and session
  const link = await post("/api/account/link", { email: "delivered+buyer@resend.dev" });
  const exp = Date.now() + 60_000;
  const verify = await fetch(`${base}/api/account/verify?c=${customerId}&e=${exp}&t=${loginLinkToken(customerId, exp)}`, { redirect: "manual" });
  const cookie = (verify.headers.get("set-cookie") ?? "").split(";")[0];
  const account = await fetch(`${base}/account`, { headers: { cookie } }).then((r) => r.text());
  const bad = await fetch(`${base}/api/account/verify?c=${customerId}&e=${exp}&t=wrong`, { redirect: "manual" });
  console.log("10 login link:", link.status, "| verify:", verify.status, !!cookie, "| account lists order:", account.includes("Your orders"), "| bad token sets cookie:", !!bad.headers.get("set-cookie"));

  // Delete my data (recipient)
  const rc = await query<{ id: string }>("SELECT recipient_customer_id AS id FROM vouchers WHERE order_id=$1", [orderId]);
  const wrong = await post("/api/erase", { c: rc[0].id, t: "wrong" });
  const erase = await post("/api/erase", { c: rc[0].id, t: signToken("erase", rc[0].id) });
  console.log("11 erase wrong token:", wrong.status, "| erase:", erase.status, JSON.stringify(await query("SELECT (SELECT email IS NULL AND erased_at IS NOT NULL FROM customers WHERE id=$2) AS customer_erased, (SELECT birth IS NULL FROM orders WHERE id=$1) AS birth_gone, (SELECT count(*)::int FROM reports WHERE order_id=$1) AS reports_left, (SELECT count(*)::int FROM consents WHERE order_id=$1) AS consents_kept", [orderId, rc[0].id])));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
