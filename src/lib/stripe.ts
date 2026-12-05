import Stripe from "stripe";
import { env } from "./env";

let client: Stripe | undefined;

export function stripe(): Stripe {
  client ??= new Stripe(env.stripeSecretKey);
  return client;
}

/** Stripe Tax product code: general electronically supplied services. */
export const DIGITAL_TAX_CODE = "txcd_10000000";
