import { env } from "@/lib/env";
import { badRequest, json, parseEmail, parseText, readJson } from "@/lib/http";
import { parseBirth, type OrderBirth } from "@/lib/birth";
import { buildItems, isProductId, isReportId, itemsTotal, PRODUCTS } from "@/lib/products";
import { attachStripeSession, createPendingOrder } from "@/lib/orders";
import { DIGITAL_TAX_CODE, stripe } from "@/lib/stripe";
import { signToken } from "@/lib/tokens";
import { fmt, getMessages, toLocale } from "@/i18n";
import { newVoucherCode } from "@/lib/gifts";

function parseGift(raw: Record<string, unknown>) {
  const recipientName = parseText(raw.recipientName, 80);
  const recipientEmail = parseEmail(raw.recipientEmail);
  const deliverOn = parseText(raw.deliverOn, 10);
  if (!recipientName || !recipientEmail || !deliverOn || !/^\d{4}-\d{2}-\d{2}$/.test(deliverOn)) return null;
  const date = new Date(`${deliverOn}T00:00:00Z`);
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  if (Number.isNaN(date.getTime()) || date < today || date.getTime() - today.getTime() > 366 * 86_400_000) return null;
  return { recipientName, recipientEmail, deliverOn, message: parseText(raw.message, 600) };
}

export const maxDuration = 30;

/**
 * Starts a purchase: stores the pending order with the consent timestamp,
 * then hands over to Stripe Checkout. No report content exists yet.
 */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return badRequest("invalid_body");

  const locale = toLocale(body.locale);
  const m = getMessages(locale);

  if (!isProductId(body.product)) return badRequest("invalid_product");
  const product = body.product;
  const addon = body.addon === null || body.addon === undefined || body.addon === "" ? null : body.addon;
  if (addon !== null && !isReportId(addon)) return badRequest("invalid_addon");

  // The tick box is never pre-ticked: the purchase cannot start without it.
  if (body.consent !== true) return badRequest("consent_required");

  const email = parseEmail(body.email);
  if (!email) return badRequest("invalid_email");

  // A gift carries no birth details: the recipient enters them when redeeming the voucher.
  const gift = body.gift && typeof body.gift === "object" ? parseGift(body.gift as Record<string, unknown>) : null;
  if (body.gift && !gift) return badRequest("invalid_gift");
  if (gift && (product === "couple" || addon)) return badRequest("invalid_product");

  let birth: OrderBirth | null = null;
  let name = parseText(body.name, 80);
  if (!gift) {
    const a = parseBirth(body.a);
    if (!a) return badRequest("invalid_birth");
    birth = { a };
    if (PRODUCTS[product].needsPartner) {
      const b = parseBirth(body.b);
      if (!b) return badRequest("invalid_partner_birth");
      birth.b = b;
    }
    name ??= a.name;
    // Map lines cannot be placed without a birth time.
    const wantsMap = PRODUCTS[product].reports.includes("map") || addon === "map";
    if (wantsMap && !a.time) return badRequest("time_required");
  }
  if (!name) return badRequest("invalid_name");

  let items;
  try {
    items = buildItems(product, addon);
  } catch {
    return badRequest("invalid_addon");
  }

  const { orderId } = await createPendingOrder({
    email,
    name,
    locale,
    items,
    birth,
    amountTotalCents: itemsTotal(items),
    consentWording: gift ? m.gift.consent : m.consent.immediateDelivery,
    consentKind: gift ? "gift_voucher_waiver" : undefined,
    voucher: gift ? { code: newVoucherCode(), ...gift } : undefined,
  });

  const cancelPath = typeof body.returnPath === "string" && /^\/[a-z0-9/-]*$/i.test(body.returnPath) ? body.returnPath : "/";
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    client_reference_id: orderId,
    customer_email: email,
    locale: locale,
    line_items: items.map((item) => {
      const label = item.sku.startsWith("addon:")
        ? fmt(m.products.addon, { report: m.products[item.reports[0]].name })
        : m.products[item.sku as keyof typeof PRODUCTS].name;
      return {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: item.priceCents,
          tax_behavior: "inclusive" as const,
          product_data: { name: `${m.brand}: ${label}`, tax_code: DIGITAL_TAX_CODE },
        },
      };
    }),
    automatic_tax: { enabled: env.stripeTaxEnabled },
    metadata: { order_id: orderId },
    // The Stripe account is shared with other sites, so the Euroastro name and
    // colours are set on each checkout rather than on the account.
    branding_settings: { display_name: m.brand, background_color: "#f7f3ea", button_color: "#17163a", border_style: "rounded" },
    payment_intent_data: { metadata: { order_id: orderId }, description: `${m.brand} order`, statement_descriptor_suffix: "EUROASTRO" },
    success_url: `${env.appUrl}/order/${orderId}?t=${signToken("order", orderId)}&paid=1`,
    cancel_url: `${env.appUrl}${cancelPath}?cancelled=1`,
    expires_at: Math.floor(Date.now() / 1000) + 2 * 60 * 60,
  });
  await attachStripeSession(orderId, session.id);

  if (!session.url) return json({ error: "stripe_unavailable" }, 502);
  return json({ url: session.url });
}
