import { randomBytes } from "node:crypto";
import type { BirthInput } from "./birth";
import { query, queryOne, transaction } from "./db";
import { sendGiftBuyerEmail, sendGiftRecipientEmail } from "./emails";
import { fulfilOrder, type OrderRow } from "./orders";
import { toLocale } from "@/i18n/config";

export type VoucherRow = {
  id: string;
  order_id: string;
  code: string;
  recipient_name: string | null;
  recipient_email: string | null;
  message: string | null;
  deliver_on: string;
  buyer_emailed_at: Date | null;
  delivered_at: Date | null;
  redeemed_at: Date | null;
  recipient_customer_id: string | null;
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes
/** Voucher code such as EA-7KQ2-M9XD-4TRB (60 random bits). */
export function newVoucherCode(): string {
  const bytes = randomBytes(12);
  const chars = [...bytes].map((b) => ALPHABET[b % 32]);
  return `EA-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
}
export const normalizeCode = (raw: string) => raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");

const COLUMNS = `id, order_id, code, recipient_name, recipient_email, message, to_char(deliver_on, 'YYYY-MM-DD') AS deliver_on,
  buyer_emailed_at, delivered_at, redeemed_at, recipient_customer_id`;

export async function getVoucherByOrder(orderId: string): Promise<VoucherRow | null> {
  return queryOne<VoucherRow>(`SELECT ${COLUMNS} FROM vouchers WHERE order_id = $1`, [orderId]);
}
export async function getVoucherByCode(code: string): Promise<VoucherRow | null> {
  return queryOne<VoucherRow>(`SELECT ${COLUMNS} FROM vouchers WHERE code = $1`, [normalizeCode(code)]);
}

/** After payment: email the buyer once, and the recipient if the delivery date has come. */
export async function processPaidVoucher(order: OrderRow, voucher: VoucherRow): Promise<void> {
  const locale = toLocale(order.locale);
  const claimed = await queryOne(
    "UPDATE vouchers SET buyer_emailed_at = now() WHERE id = $1 AND buyer_emailed_at IS NULL RETURNING id",
    [voucher.id],
  );
  if (claimed) {
    try {
      await sendGiftBuyerEmail(order.id, voucher, locale);
      await query("UPDATE orders SET email_sent_at = COALESCE(email_sent_at, now()) WHERE id = $1", [order.id]);
    } catch (err) {
      await query("UPDATE vouchers SET buyer_emailed_at = NULL WHERE id = $1", [voucher.id]);
      throw err;
    }
  }
  await deliverVoucherIfDue(voucher.id);
}

async function deliverVoucherIfDue(voucherId: string): Promise<boolean> {
  const due = await queryOne<{ id: string }>(
    `UPDATE vouchers v SET delivered_at = now()
      WHERE v.id = $1 AND v.delivered_at IS NULL AND v.deliver_on <= CURRENT_DATE AND v.recipient_email IS NOT NULL
        AND EXISTS (SELECT 1 FROM orders o WHERE o.id = v.order_id AND o.status = 'paid')
      RETURNING v.id`,
    [voucherId],
  );
  if (!due) return false;
  try {
    await sendGiftRecipientEmail(voucherId);
    return true;
  } catch (err) {
    await query("UPDATE vouchers SET delivered_at = NULL WHERE id = $1", [voucherId]);
    throw err;
  }
}

/** Daily: send the vouchers whose delivery date has arrived. */
export async function deliverDueVouchers(): Promise<number> {
  const rows = await query<{ id: string }>(
    `SELECT v.id FROM vouchers v JOIN orders o ON o.id = v.order_id
      WHERE v.delivered_at IS NULL AND v.deliver_on <= CURRENT_DATE AND o.status = 'paid' LIMIT 50`,
  );
  let sent = 0;
  for (const { id } of rows) {
    try {
      if (await deliverVoucherIfDue(id)) sent++;
    } catch (err) {
      console.error("voucher delivery failed", id, err);
    }
  }
  return sent;
}

export type RedeemResult = { ok: true; orderId: string } | { ok: false; reason: "invalid" | "not_paid" | "redeemed" };

/** Attaches the recipient's birth details to the gift order and generates the reports. */
export async function redeemVoucher(code: string, birth: BirthInput, email: string, locale: string): Promise<RedeemResult> {
  const outcome = await transaction<RedeemResult>(async (db) => {
    const v = await db.query<{ id: string; order_id: string; redeemed_at: Date | null; status: string }>(
      `SELECT v.id, v.order_id, v.redeemed_at, o.status FROM vouchers v JOIN orders o ON o.id = v.order_id
        WHERE v.code = $1 FOR UPDATE OF v`,
      [normalizeCode(code)],
    );
    const row = v.rows[0];
    if (!row) return { ok: false, reason: "invalid" };
    if (row.redeemed_at) return { ok: false, reason: "redeemed" };
    if (row.status !== "paid") return { ok: false, reason: "not_paid" };
    const customer = await db.query<{ id: string }>(
      `INSERT INTO customers (email, name, locale) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET locale = EXCLUDED.locale RETURNING id`,
      [email, birth.name, locale],
    );
    await db.query("UPDATE orders SET birth = $2 WHERE id = $1", [row.order_id, JSON.stringify({ a: birth })]);
    await db.query(
      "UPDATE vouchers SET redeemed_at = now(), recipient_customer_id = $2, delivered_at = COALESCE(delivered_at, now()) WHERE id = $1",
      [row.id, customer.rows[0].id],
    );
    await db.query("UPDATE orders SET email_sent_at = NULL WHERE id = $1", [row.order_id]);
    return { ok: true, orderId: row.order_id };
  });
  if (outcome.ok) await fulfilOrder(outcome.orderId);
  return outcome;
}
