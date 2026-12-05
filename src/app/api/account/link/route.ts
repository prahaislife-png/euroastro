import { queryOne } from "@/lib/db";
import { sendLoginEmail } from "@/lib/emails";
import { env } from "@/lib/env";
import { badRequest, json, parseEmail, readJson } from "@/lib/http";
import { LOGIN_LINK_MINUTES, loginLinkToken } from "@/lib/session";
import { toLocale } from "@/i18n";

/** Emails a sign-in link. The answer is the same whether or not the address is known. */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  const email = parseEmail(body?.email);
  if (!email) return badRequest("invalid_email");
  const locale = toLocale(body?.locale);
  const customer = await queryOne<{ id: string }>(
    `SELECT c.id FROM customers c WHERE c.email = $1 AND c.erased_at IS NULL AND (
       EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status IN ('paid','fulfilled'))
       OR EXISTS (SELECT 1 FROM vouchers v WHERE v.recipient_customer_id = c.id))`,
    [email],
  );
  if (customer) {
    const expires = Date.now() + LOGIN_LINK_MINUTES * 60_000;
    const url = `${env.appUrl}/api/account/verify?c=${customer.id}&e=${expires}&t=${loginLinkToken(customer.id, expires)}&l=${locale}`;
    await sendLoginEmail(email, url, customer.id, locale);
  }
  return json({ ok: true });
}
