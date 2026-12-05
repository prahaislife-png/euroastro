import { env } from "@/lib/env";
import { json } from "@/lib/http";
import { purgeUnpaid, retryUnfulfilled } from "@/lib/orders";

export const maxDuration = 60;

/** Daily housekeeping, called by Vercel Cron with the CRON_SECRET bearer token. */
export async function GET(request: Request): Promise<Response> {
  if (request.headers.get("authorization") !== `Bearer ${env.cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const purged = await purgeUnpaid();
  const retried = await retryUnfulfilled();
  return json({ purged, retried: retried.length });
}
