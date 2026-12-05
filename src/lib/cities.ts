import citiesJson from "../../data/cities.json";

export type City = {
  slug: string;
  name: string;
  /** ISO 3166-1 alpha-2 */
  country: string;
  lat: number;
  lon: number;
  population: number;
  tz: string;
  capital: boolean;
};

export const CITIES: City[] = citiesJson as City[];
const bySlug = new Map(CITIES.map((c) => [c.slug, c]));

export function getCity(slug: string): City | undefined {
  return bySlug.get(slug);
}

export function countryName(code: string, locale: string): string {
  if (code === "XK") return "Kosovo";
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearbyCities(city: City, count = 6): City[] {
  return CITIES.filter((c) => c.slug !== city.slug)
    .map((c) => ({ c, d: distanceKm(city, c) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, count)
    .map((x) => x.c);
}
