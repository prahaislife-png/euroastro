import type Stripe from "stripe";
import { query, queryOne, transaction } from "./db";
import type { OrderBirth } from "./birth";
import { itemsReports, type OrderItem, type ReportId } from "./products";
import type { Locale } from "@/i18n/config";
import { toLocale } from "@/i18n/config";
import { renderReport, wrapReportDocument } from "./reports";
import { htmlToPdf } from "./pdf";
import { sendOrderEmail } from "./emails";
import { isUuid } from "./tokens";
import { getVoucherByOrder, processPaidVoucher } from "./gifts";

export type OrderStatus = "pending" | "paid" | "fulfilled" | "refunded" | "expired";

export type OrderRow = {
  id: string;
  number: string;
  customer_id: string;
  status: OrderStatus;
  locale: string;
  items: OrderItem[];
  birth: OrderBirth | null;
  amount_total_cents: number;
  tax_cents: number | null;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  created_at: Date;
  paid_at: Date | null;
  fulfilled_at: Date | null;
  email_sent_at: Date | null;
  refunded_at: Date | null;
};

export type ReportRow = {
  id: string;
  order_id: string;
  product: ReportId;
  status: "queued" | "ready" | "failed";
  html: string | null;
  error: string | null;
  generated_at: Date | null;
};

export const CONSENT_IMMEDIATE_DELIVERY = "immediate_delivery_waiver";

/** Creates the customer (if new), a pending order and the consent record in one transaction. */
export async function createPendingOrder(input: {
  email: string;
  name: string;
  locale: Locale;
  items: OrderItem[];
  birth: OrderBirth | null;
  amountTotalCents: number;
  consentWording: string;
  consentKind?: string;
  /** Set for gift orders: the voucher is created together with the order. */
  voucher?: { code: string; recipientName: string; recipientEmail: string; message: string | null; deliverOn: string };
}): Promise<{ orderId: string; customerId: string }> {
  return transaction(async (db) => {
    const customer = await db.query<{ id: string }>(
      `INSERT INTO customers (email, name, locale) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET locale = EXCLUDED.locale
       RETURNING id`,
      [input.email, input.name, input.locale],
    );
    const customerId = customer.rows[0].id;
    const order = await db.query<{ id: string }>(
      `INSERT INTO orders (customer_id, locale, items, birth, amount_total_cents)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [customerId, input.locale, JSON.stringify(input.items), input.birth ? JSON.stringify(input.birth) : null, input.amountTotalCents],
    );
    const orderId = order.rows[0].id;
    await db.query(
      `INSERT INTO consents (order_id, kind, wording, locale) VALUES ($1, $2, $3, $4)`,
      [orderId, input.consentKind ?? CONSENT_IMMEDIATE_DELIVERY, input.consentWording, input.locale],
    );
    if (input.voucher) {
      const v = input.voucher;
      await db.query(
        `INSERT INTO vouchers (order_id, code, recipient_name, recipient_email, message, deliver_on) VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderId, v.code, v.recipientName, v.recipientEmail, v.message, v.deliverOn],
      );
    }
    return { orderId, customerId };
  });
}

export async function attachStripeSession(orderId: string, sessionId: string): Promise<void> {
  await query("UPDATE orders SET stripe_session_id = $2 WHERE id = $1", [orderId, sessionId]);
}

export async function getOrder(orderId: string): Promise<OrderRow | null> {
  return queryOne<OrderRow>("SELECT * FROM orders WHERE id = $1", [orderId]);
}

export async function getOrderReports(orderId: string): Promise<ReportRow[]> {
  return query<ReportRow>(
    "SELECT id, order_id, product, status, html, error, generated_at FROM reports WHERE order_id = $1 ORDER BY created_at",
    [orderId],
  );
}

export async function getReportPdf(orderId: string, product: string): Promise<Buffer | null> {
  const row = await queryOne<{ pdf: Buffer | null }>(
    "SELECT pdf FROM reports WHERE order_id = $1 AND product = $2 AND status = 'ready'",
    [orderId, product],
  );
  return row?.pdf ?? null;
}

/**
 * Records a completed Checkout Session. Safe to call more than once.
 * Returns the order id when the session belongs to a known order and is paid.
 */
export async function markOrderPaid(session: Stripe.Checkout.Session): Promise<string | null> {
  const orderId = session.client_reference_id;
  // The Stripe account may serve other sites too: ignore sessions that are not Euroastro orders.
  if (!isUuid(orderId) || session.payment_status !== "paid") return null;
  const paymentIntent =
    typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const row = await queryOne<{ id: string }>(
    `UPDATE orders
        SET status = CASE WHEN status IN ('pending','expired') THEN 'paid' ELSE status END,
            paid_at = COALESCE(paid_at, now()),
            stripe_session_id = $2,
            stripe_payment_intent_id = $3,
            amount_total_cents = COALESCE($4, amount_total_cents),
            tax_cents = $5
      WHERE id = $1
      RETURNING id`,
    [orderId, session.id, paymentIntent, session.amount_total, session.total_details?.amount_tax ?? null],
  );
  return row?.id ?? null;
}

/**
 * Generates every report of a paid order, stores HTML and PDF, then emails the
 * customer once. Idempotent: finished reports and a sent email are skipped.
 */
export async function fulfilOrder(orderId: string): Promise<void> {
  const order = await getOrder(orderId);
  if (!order) return;
  if (order.status !== "paid" && order.status !== "fulfilled") return;
  // A gift is not generated at payment: the buyer gets the voucher, and the
  // report is made when the recipient redeems it with their own birth details.
  const voucher = await getVoucherByOrder(orderId);
  if (voucher && !voucher.redeemed_at) {
    await processPaidVoucher(order, voucher);
    return;
  }
  if (!order.birth) return;
  const locale = toLocale(order.locale);

  for (const product of itemsReports(order.items)) {
    const existing = await queryOne<{ status: string }>(
      "SELECT status FROM reports WHERE order_id = $1 AND product = $2",
      [orderId, product],
    );
    if (existing?.status === "ready") continue;
    await query(
      `INSERT INTO reports (order_id, product) VALUES ($1, $2)
       ON CONFLICT (order_id, product) DO UPDATE SET status = 'queued', error = NULL`,
      [orderId, product],
    );
    try {
      const rendered = renderReport(product, order.birth, locale);
      const pdf = await htmlToPdf(wrapReportDocument(rendered, locale));
      await query(
        `UPDATE reports SET status = 'ready', html = $3, pdf = $4, generated_at = now(), error = NULL
          WHERE order_id = $1 AND product = $2`,
        [orderId, product, rendered.body, pdf],
      );
    } catch (err) {
      await query("UPDATE reports SET status = 'failed', error = $3 WHERE order_id = $1 AND product = $2", [
        orderId,
        product,
        err instanceof Error ? err.message.slice(0, 500) : "unknown error",
      ]);
      throw err;
    }
  }

  await query(
    "UPDATE orders SET status = 'fulfilled', fulfilled_at = COALESCE(fulfilled_at, now()) WHERE id = $1 AND status = 'paid'",
    [orderId],
  );

  // Claim the email first so two concurrent runs cannot both send it.
  const claimed = await queryOne<{ id: string }>(
    "UPDATE orders SET email_sent_at = now() WHERE id = $1 AND email_sent_at IS NULL RETURNING id",
    [orderId],
  );
  if (claimed) {
    try {
      await sendOrderEmail(orderId);
    } catch (err) {
      await query("UPDATE orders SET email_sent_at = NULL WHERE id = $1", [orderId]);
      throw err;
    }
  }
}

export async function markRefunded(paymentIntentId: string): Promise<string | null> {
  const row = await queryOne<{ id: string }>(
    `UPDATE orders SET status = 'refunded', refunded_at = COALESCE(refunded_at, now())
      WHERE stripe_payment_intent_id = $1 RETURNING id`,
    [paymentIntentId],
  );
  return row?.id ?? null;
}

export async function markSessionExpired(sessionId: string): Promise<void> {
  await query("UPDATE orders SET status = 'expired' WHERE stripe_session_id = $1 AND status = 'pending'", [sessionId]);
}

/**
 * Data minimisation: unpaid orders hold birth data, so they are removed after a
 * day, together with customers that never bought anything.
 */
export async function purgeUnpaid(): Promise<{ orders: number; customers: number }> {
  const orders = await query(
    `DELETE FROM orders WHERE status IN ('pending','expired') AND created_at < now() - interval '24 hours' RETURNING id`,
  );
  const customers = await query(
    `DELETE FROM customers c
      WHERE c.created_at < now() - interval '24 hours'
        AND c.erased_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
      RETURNING id`,
  );
  return { orders: orders.length, customers: customers.length };
}

/** Recovery for orders that were paid but whose generation or email failed. */
export async function retryUnfulfilled(limit = 5): Promise<string[]> {
  const rows = await query<{ id: string }>(
    `SELECT id FROM orders
      WHERE (status = 'paid' OR (status = 'fulfilled' AND email_sent_at IS NULL))
        AND paid_at < now() - interval '2 minutes'
      ORDER BY paid_at LIMIT $1`,
    [limit],
  );
  const done: string[] = [];
  for (const { id } of rows) {
    try {
      await fulfilOrder(id);
      done.push(id);
    } catch (err) {
      console.error("retry fulfil failed", id, err);
    }
  }
  return done;
}

/**
 * Delete-my-data: removes the email, name, birth details and reports. The bare
 * order row (amount, dates, consent timestamp) stays because accounting and
 * consumer law require proof of the sale.
 */
export async function eraseCustomer(customerId: string): Promise<boolean> {
  return transaction(async (db) => {
    const customer = await db.query("SELECT id FROM customers WHERE id = $1 AND erased_at IS NULL FOR UPDATE", [customerId]);
    if (customer.rowCount === 0) return false;
    await db.query(
      "DELETE FROM reports WHERE order_id IN (SELECT id FROM orders WHERE customer_id = $1)",
      [customerId],
    );
    await db.query("DELETE FROM orders WHERE customer_id = $1 AND status IN ('pending','expired')", [customerId]);
    await db.query("UPDATE orders SET birth = NULL WHERE customer_id = $1", [customerId]);
    // Gifts this person received: their birth details and reports live on the buyer's order.
    await db.query(
      "DELETE FROM reports WHERE order_id IN (SELECT order_id FROM vouchers WHERE recipient_customer_id = $1)",
      [customerId],
    );
    await db.query(
      "UPDATE orders SET birth = NULL WHERE id IN (SELECT order_id FROM vouchers WHERE recipient_customer_id = $1)",
      [customerId],
    );
    await db.query(
      "UPDATE vouchers SET recipient_name = NULL, recipient_email = NULL, message = NULL WHERE recipient_customer_id = $1",
      [customerId],
    );
    // Gifts this person gave and that were already delivered: drop the recipient's contact details.
    await db.query(
      `UPDATE vouchers SET recipient_email = NULL, message = NULL
        WHERE delivered_at IS NOT NULL AND order_id IN (SELECT id FROM orders WHERE customer_id = $1)`,
      [customerId],
    );
    await db.query("UPDATE customers SET email = NULL, name = NULL, erased_at = now() WHERE id = $1", [customerId]);
    await db.query(
      "INSERT INTO erasure_requests (customer_id, completed_at) VALUES ($1, now())",
      [customerId],
    );
    return true;
  });
}
