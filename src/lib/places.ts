import { query } from "./db";

export type Place = {
  id: number;
  name: string;
  country: string;
  admin1: string | null;
  lat: number;
  lon: number;
  tz: string;
};

const MAP: Record<string, string> = {
  "ß": "ss", "ø": "o", "ł": "l", "đ": "d", "æ": "ae", "œ": "oe", "þ": "th", "ð": "d", "ı": "i",
};

/** Must match scripts/normalize-place.mjs, which builds the search column. */
export function normalizePlace(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ßøłđæœþðı]/g, (c) => MAP[c])
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function searchPlaces(q: string, limit = 8): Promise<Place[]> {
  const n = normalizePlace(q);
  if (n.length < 2) return [];
  const like = n.replace(/[\\%_]/g, "\\$&");
  return query<Place>(
    `SELECT geoname_id AS id, name, country, admin1, lat, lon, tz
       FROM places
      WHERE search LIKE $1
      ORDER BY (search LIKE $2) DESC, population DESC
      LIMIT $3`,
    [`%|${like}%`, `|${like}%`, limit],
  );
}

export async function getPlace(id: number): Promise<Place | null> {
  const rows = await query<Place>(
    "SELECT geoname_id AS id, name, country, admin1, lat, lon, tz FROM places WHERE geoname_id = $1",
    [id],
  );
  return rows[0] ?? null;
}
