import { json } from "@/lib/http";
import { searchPlaces } from "@/lib/places";

/** Birthplace autocomplete over the GeoNames table. */
export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.length > 80) return json({ places: [] });
  const places = await searchPlaces(q);
  return Response.json({ places }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
