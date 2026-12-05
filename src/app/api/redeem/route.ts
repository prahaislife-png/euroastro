import { parseBirth } from "@/lib/birth";
import { giftOrderUrl } from "@/lib/emails";
import { getVoucherByCode, redeemVoucher } from "@/lib/gifts";
import { badRequest, json, parseEmail, parseText, readJson } from "@/lib/http";
import { getOrder } from "@/lib/orders";
import { itemsReports } from "@/lib/products";
import { toLocale } from "@/i18n";

export const maxDuration = 60;

/** Redeems a gift voucher: stores the recipient's birth details and generates the reports. */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return badRequest("invalid_body");
  const code = parseText(body.code, 40);
  const email = parseEmail(body.email);
  const birth = parseBirth(body.a);
  if (!code) return badRequest("invalid_code");
  if (!email) return badRequest("invalid_email");
  if (!birth) return badRequest("invalid_birth");
  const locale = toLocale(body.locale);

  const voucher = await getVoucherByCode(code);
  const order = voucher ? await getOrder(voucher.order_id) : null;
  if (!voucher || !order) return badRequest("invalid");
  if (itemsReports(order.items).includes("map") && !birth.time) return badRequest("time_required");

  const result = await redeemVoucher(code, birth, email, locale);
  if (!result.ok) return badRequest(result.reason);
  return json({ url: giftOrderUrl(result.orderId, locale) });
}
