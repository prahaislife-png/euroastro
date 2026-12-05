import { getOrder, getReportPdf } from "@/lib/orders";
import { isReportId } from "@/lib/products";
import { isUuid, verifyToken } from "@/lib/tokens";
import { getMessages, toLocale } from "@/i18n";

/** PDF download. Needs the signed order token; refunded orders lose access. */
export async function GET(request: Request, ctx: RouteContext<"/api/order/[id]/pdf/[product]">): Promise<Response> {
  const { id, product } = await ctx.params;
  const token = new URL(request.url).searchParams.get("t");
  if (!isUuid(id) || !isReportId(product) || !verifyToken("order", id, token)) {
    return new Response("Not found", { status: 404 });
  }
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
