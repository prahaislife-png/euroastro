import { json } from "@/lib/http";
import { fulfilOrder, getOrder, markOrderPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";
import { getVoucherByOrder } from "@/lib/gifts";
import { orderAccess } from "@/lib/tokens";

export const maxDuration = 60;

/**
 * Polled by the order page while it waits. Also a safety net: if the Stripe
 * webhook is late or missed, the payment is checked here and the reports are
 * generated from this request instead.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/order/[id]/status">): Promise<Response> {
  const { id } = await ctx.params;
  const q = new URL(request.url).searchParams;
  if (!orderAccess(id, { t: q.get("t"), g: q.get("g") })) return json({ error: "not_found" }, 404);
  let order = await getOrder(id);
  if (!order) return json({ error: "not_found" }, 404);

  try {
    const age = Date.now() - order.created_at.getTime();
    if (order.status === "pending" && order.stripe_session_id && age > 8_000) {
      const session = await stripe().checkout.sessions.retrieve(order.stripe_session_id);
      if (session.payment_status === "paid") {
        await markOrderPaid(session);
        await fulfilOrder(id);
      }
    } else if (order.status === "paid" && order.paid_at && Date.now() - order.paid_at.getTime() > 20_000) {
      await fulfilOrder(id);
    }
  } catch (err) {
    console.error("order status fallback failed", id, err);
  }
  order = (await getOrder(id)) ?? order;
  const voucher = await getVoucherByOrder(id);
  return json({ status: voucher && !voucher.redeemed_at && order.status === "paid" ? "gift" : order.status });
}
