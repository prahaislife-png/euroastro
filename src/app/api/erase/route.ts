import { queryOne } from "@/lib/db";
import { eraseUrl, sendErasedEmail, sendEraseLinkEmail } from "@/lib/emails";
import { badRequest, json, parseEmail, readJson } from "@/lib/http";
import { eraseCustomer } from "@/lib/orders";
import { isUuid, verifyToken } from "@/lib/tokens";
import { toLocale } from "@/i18n";

/**
 * Delete-my-data.
 *  - { c, t }: signed link from an email, erases at once.
 *  - { email }: sends that address a signed link (same answer whether or not it is known).
 */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return badRequest("invalid_body");

  if (body.c !== undefined) {
    if (!isUuid(body.c) || typeof body.t !== "string" || !verifyToken("erase", body.c, body.t)) {
      return badRequest("invalid_link");
    }
    const customer = await queryOne<{ email: string | null; locale: string }>(
      "SELECT email, locale FROM customers WHERE id = $1",
      [body.c],
    );
    const erased = await eraseCustomer(body.c);
    if (erased && customer?.email) {
      await sendErasedEmail(customer.email, toLocale(customer.locale)).catch((err) =>
        console.error("erased email failed", err),
      );
    }
    return json({ ok: true });
  }

  const email = parseEmail(body.email);
  if (!email) return badRequest("invalid_email");
  const customer = await queryOne<{ id: string; locale: string }>(
    "SELECT id, locale FROM customers WHERE email = $1 AND erased_at IS NULL",
    [email],
  );
  if (customer) {
    await sendEraseLinkEmail(email, eraseUrl(customer.id), toLocale(customer.locale));
  }
  return json({ ok: true });
}
