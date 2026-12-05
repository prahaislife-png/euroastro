import type { MetadataRoute } from "next";
import { locales, localePath } from "@/i18n";
import { CITIES } from "@/lib/cities";
import { env } from "@/lib/env";

const PAGES = ["/", "/2027", "/map", "/portrait", "/couple", "/chart", "/duo", "/gift", "/city", "/terms", "/privacy", "/withdrawal", "/imprint",
  "/sample/year2027", "/sample/map", "/sample/portrait", "/sample/couple", "/sample/move", "/move-to-europe"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.appUrl;
  return locales.flatMap((locale) => [
    ...PAGES.map((p) => ({ url: `${base}${localePath(locale, p)}`, changeFrequency: "monthly" as const, priority: p === "/" || p === "/2027" ? 1 : 0.7 })),
    ...CITIES.map((c) => ({ url: `${base}${localePath(locale, `/city/${c.slug}`)}`, changeFrequency: "yearly" as const, priority: 0.4 })),
  ]);
}
