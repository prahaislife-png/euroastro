import { queryOne } from "@/lib/db";
import { sendWithdrawalEmails } from "@/lib/emails";
import { badRequest, json, parseEmail, parseText, readJson } from "@/lib/http";
import { toLocale } from "@/i18n";

/** Records a withdrawal request and notifies the owner and the customer. */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return badRequest("invalid_body");
  const name = parseText(body.name, 120);
  const email = parseEmail(body.email);
  if (!name) return badRequest("invalid_name");
  if (!email) return badRequest("invalid_email");
  const orderRef = parseText(body.order, 60);
  const message = parseText(body.message, 2000);
  const locale = toLocale(body.locale);

  // Link the request to an order only when number and email both match.
  const number = orderRef?.replace(/\D/g, "") ?? "";
  const match = number
    ? await queryOne<{ id: string; customer_id: string }>(
        `SELECT o.id, o.customer_id FROM orders o JOIN customers c ON c.id = o.customer_id
          WHERE o.number = $1 AND c.email = $2`,
        [number, email],
      )
    : null;

  const row = await queryOne<{ id: string; created_at: Date }>(
    `INSERT INTO withdrawal_requests (order_id, name, email, order_ref, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at`,
    [match?.id ?? null, name, email, orderRef, message],
  );
  if (!row) return json({ error: "server_error" }, 500);

  await sendWithdrawalEmails({
    id: row.id, name, email, orderRef, message, locale,
    customerId: match?.customer_id ?? null, createdAt: row.created_at,
  });
  return json({ ok: true, receivedAt: row.created_at.toISOString() });
}
