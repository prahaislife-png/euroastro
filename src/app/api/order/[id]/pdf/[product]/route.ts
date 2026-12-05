import { getOrder, getReportPdf } from "@/lib/orders";
import { isReportId } from "@/lib/products";
import { orderAccess } from "@/lib/tokens";
import { getVoucherByOrder } from "@/lib/gifts";
import { getMessages, toLocale } from "@/i18n";

/** PDF download. Needs the signed order token; refunded orders lose access. */
export async function GET(request: Request, ctx: RouteContext<"/api/order/[id]/pdf/[product]">): Promise<Response> {
  const { id, product } = await ctx.params;
  const q = new URL(request.url).searchParams;
  const access = orderAccess(id, { t: q.get("t"), g: q.get("g") });
  if (!access || !isReportId(product)) return new Response("Not found", { status: 404 });
  // A gift's reports belong to the recipient, not the buyer.
  const voucher = await getVoucherByOrder(id);
  if ((voucher ? "recipient" : "buyer") !== access) return new Response("Not found", { status: 404 });
  const order = await getOrder(id);
  if (!order || order.status !== "fulfilled") return new Response("Not found", { status: 404 });
  const pdf = await getReportPdf(id, product);
  if (!pdf) return new Response("Not found", { status: 404 });
  const m = getMessages(toLocale(order.locale));
  const filename = `${m.brand}-${m.products[product].name}`.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase() + ".pdf";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
