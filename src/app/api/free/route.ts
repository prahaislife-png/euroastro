import { badRequest, json, readJson } from "@/lib/http";
import { parseBirth } from "@/lib/birth";
import { cityReading, freeChart, freeDuo, freeMap, teaser2027, teaserCouple } from "@/lib/free";
import { getCity } from "@/lib/cities";
import { moveView } from "@/lib/move";
import { toLocale } from "@/i18n";

/** Free previews: chart, 2027 teaser, couple teaser, map lines. Never returns report text. */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);
  if (!body) return badRequest("invalid_body");
  const locale = toLocale(body.locale);
  const withName = (raw: unknown, fallback: string) =>
    raw && typeof raw === "object" ? parseBirth({ ...(raw as object), name: (raw as { name?: string }).name || fallback }) : null;
  const a = withName(body.a, "You");
  if (!a) return badRequest("invalid_birth");

  switch (body.kind) {
    case "chart":
      return json(freeChart(a, locale));
    case "year2027":
      return json(teaser2027(a, locale));
    case "city": {
      const city = typeof body.city === "string" ? getCity(body.city) : undefined;
      return city ? json(cityReading(a, city, locale)) : badRequest("invalid_city");
    }
    case "move":
      return json(moveView(a, locale));
    case "map": {
      const map = freeMap(a, locale);
      return map ? json(map) : badRequest("time_required");
    }
    case "couple":
    case "duo": {
      const b = withName(body.b, "Partner");
      if (!b) return badRequest("invalid_partner_birth");
      if (body.kind === "couple") return json(teaserCouple(a, b, locale));
      const duo = freeDuo(a, b, locale);
      return duo ? json(duo) : badRequest("time_required");
    }
    default:
      return badRequest("invalid_kind");
  }
}
