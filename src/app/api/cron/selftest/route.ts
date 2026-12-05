import { env } from "@/lib/env";
import { query, queryOne } from "@/lib/db";
import { json } from "@/lib/http";
import { htmlToPdf } from "@/lib/pdf";
import { renderReport, wrapReportDocument } from "@/lib/reports";

export const maxDuration = 60;

/**
 * Operational health check, protected by the CRON_SECRET bearer token.
 * Checks the database, renders a sample report to PDF on this server, and
 * reports which integrations are configured. Stores and sends nothing.
 */
export async function GET(request: Request): Promise<Response> {
  if (request.headers.get("authorization") !== `Bearer ${env.cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const result: Record<string, unknown> = { appUrl: env.appUrl };
  try {
    const row = await queryOne<{ places: number; orders: number }>(
      "SELECT (SELECT count(*)::int FROM places) AS places, (SELECT count(*)::int FROM orders) AS orders",
    );
    result.database = { ok: true, ...row };
  } catch (err) {
    result.database = { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
  try {
    // Recent orders without personal data: enough to confirm that a purchase went through.
    result.recentOrders = await query(
      `SELECT o.number, o.status, o.amount_total_cents AS cents, o.tax_cents AS tax,
              (SELECT string_agg(i->>'sku', '+') FROM jsonb_array_elements(o.items) i) AS items,
              (SELECT count(*)::int FROM reports r WHERE r.order_id = o.id AND r.status = 'ready' AND r.pdf IS NOT NULL) AS pdfs,
              o.email_sent_at IS NOT NULL AS emailed,
              (SELECT count(*)::int FROM consents c WHERE c.order_id = o.id) AS consents,
              round(extract(epoch FROM (o.fulfilled_at - o.paid_at)))::int AS seconds_to_deliver,
              to_char(o.created_at, 'YYYY-MM-DD HH24:MI') AS created
         FROM orders o ORDER BY o.created_at DESC LIMIT 8`,
    );
    result.requests = await queryOne(
      "SELECT (SELECT count(*)::int FROM withdrawal_requests) AS withdrawals, (SELECT count(*)::int FROM erasure_requests) AS erasures",
    );
  } catch (err) {
    result.recentOrders = { error: err instanceof Error ? err.message : String(err) };
  }
  try {
    const started = Date.now();
    const sample = { a: { name: "Sample", date: "1990-07-15", time: "14:30", place: "Prague", lat: 50.0755, lon: 14.4378, tz: "Europe/Prague" } };
    const pdf = await htmlToPdf(wrapReportDocument(renderReport("map", sample, "en"), "en"));
    result.pdf = { ok: pdf.subarray(0, 5).toString() === "%PDF-", bytes: pdf.length, ms: Date.now() - started };
  } catch (err) {
    result.pdf = { ok: false, error: err instanceof Error ? err.message.slice(0, 300) : String(err) };
  }
  const has = (name: string) => !!process.env[name];
  result.configured = {
    stripeSecretKey: has("STRIPE_SECRET_KEY"),
    stripeWebhookSecret: has("STRIPE_WEBHOOK_SECRET"),
    stripeMode: process.env.STRIPE_SECRET_KEY?.includes("_live_") ? "live" : process.env.STRIPE_SECRET_KEY ? "test" : null,
    resendApiKey: has("RESEND_API_KEY"),
    emailFrom: process.env.EMAIL_FROM ?? null,
  };
  return json(result);
}
