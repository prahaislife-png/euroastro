import { env } from "@/lib/env";
import { badRequest, json, parseEmail, parseText, readJson } from "@/lib/http";
import { parseBirth, type OrderBirth } from "@/lib/birth";
import { buildItems, isProductId, isReportId, itemsTotal, PRODUCTS } from "@/lib/products";
import { attachStripeSession, createPendingOrder } from "@/lib/orders";
import { DIGITAL_TAX_CODE, stripe } from "@/lib/stripe";
import { signToken } from "@/lib/tokens";
import { fmt, getMessages, toLocale } from "@/i18n";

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

  const a = parseBirth(body.a);
  if (!a) return badRequest("invalid_birth");
  const birth: OrderBirth = { a };
  if (PRODUCTS[product].needsPartner) {
    const b = parseBirth(body.b);
    if (!b) return badRequest("invalid_partner_birth");
    birth.b = b;
  }
  const name = parseText(body.name, 80) ?? a.name;
  // Map lines cannot be placed without a birth time.
  const wantsMap = PRODUCTS[product].reports.includes("map") || addon === "map";
  if (wantsMap && !a.time) return badRequest("time_required");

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
    consentWording: m.consent.immediateDelivery,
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
    payment_intent_data: { metadata: { order_id: orderId } },
    success_url: `${env.appUrl}/order/${orderId}?t=${signToken("order", orderId)}&paid=1`,
    cancel_url: `${env.appUrl}${cancelPath}?cancelled=1`,
    expires_at: Math.floor(Date.now() / 1000) + 2 * 60 * 60,
  });
  await attachStripeSession(orderId, session.id);

  if (!session.url) return json({ error: "stripe_unavailable" }, 502);
  return json({ url: session.url });
}
