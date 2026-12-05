import type Stripe from "stripe";
import { env } from "@/lib/env";
import { query, queryOne } from "@/lib/db";
import { fulfilOrder, markOrderPaid, markRefunded, markSessionExpired } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Report generation (chart, PDF, email) happens inside this request. If it
// fails we answer 500 and Stripe retries the event with back-off.
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  const signature = request.headers.get("stripe-signature");
  const payload = await request.text();
  if (!signature) return new Response("missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(payload, signature, env.stripeWebhookSecret);
  } catch {
    return new Response("invalid signature", { status: 400 });
  }

  const seen = await queryOne("SELECT 1 AS x FROM stripe_events WHERE id = $1", [event.id]);
  if (seen) return new Response("already handled", { status: 200 });

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const orderId = await markOrderPaid(event.data.object);
      if (orderId) await fulfilOrder(orderId);
      break;
    }
    case "checkout.session.expired":
      await markSessionExpired(event.data.object.id);
      break;
    case "charge.refunded": {
      const charge = event.data.object;
      const paymentIntent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (charge.refunded && paymentIntent) await markRefunded(paymentIntent);
      break;
    }
    default:
      break;
  }

  // Recorded only after success, so a failed attempt is retried by Stripe.
  await query("INSERT INTO stripe_events (id, type) VALUES ($1, $2) ON CONFLICT DO NOTHING", [event.id, event.type]);
  return new Response("ok", { status: 200 });
}
