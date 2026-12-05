import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CityPersonal } from "@/components/CityPersonal";
import { getContent } from "@/content";
import { fmt, getMessages, isLocale, locales, localePath, toLocale } from "@/i18n";
import { CITIES, countryName, getCity, nearbyCities, type City } from "@/lib/cities";
import { THEMES } from "@/lib/engine/lines";

// Each city page is fully prerendered for search engines; navigating to one may wait for that page.
export const instant = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => CITIES.map((c) => ({ lang, slug: c.slug })));
}

const coord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? pos : neg}`;
function vars(city: City, locale: string, sizes: Record<string, string>, capital: string) {
  const size = city.population > 1_500_000 ? sizes.huge : city.population > 500_000 ? sizes.large : city.population > 150_000 ? sizes.medium : sizes.small;
  return {
    city: city.name, country: countryName(city.country, locale), size, lat: coord(city.lat, "N", "S"), lon: coord(city.lon, "E", "W"),
    capital: city.capital ? capital : "",
  };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/city/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const city = getCity(slug);
  if (!city) return {};
  const locale = toLocale(lang), t = getContent(locale).cityPage;
  const v = { city: city.name, country: countryName(city.country, locale) };
  return { title: fmt(t.title, v), description: fmt(t.metaDescription, v), alternates: { canonical: localePath(locale, `/city/${slug}`) } };
}

export default async function Page({ params }: PageProps<"/[lang]/city/[slug]">) {
  const { lang, slug } = await params;
  const city = getCity(slug);
  if (!isLocale(lang) || !city) notFound();
  const locale = lang;
  const m = getMessages(locale), c = getContent(locale), t = c.cityPage;
  const v = vars(city, locale, t.sizes, t.capital);
  return (
    <section className="hero">
      <div className="wrap narrow">
        <p className="kicker">{v.country}</p>
        <h1>{fmt(t.title, v)}</h1>
        <p className="lead">{fmt(t.lead, v)}</p>

        <div style={{ margin: "24px 0" }}>
          <CityPersonal slug={slug} locale={locale} text={{
            t: { personalTitle: fmt(t.personalTitle, v), personalEmpty: fmt(t.personalEmpty, v), personalNone: fmt(t.personalNone, v),
              personalNeedsTime: t.personalNeedsTime, cta: t.cta, ctaText: t.ctaText },
            km: m.map.km, form: m.form, mapPath: localePath(locale, "/map"),
          }} />
        </div>

        <div className="prose">
          <h2>{fmt(t.aboutTitle, v)}</h2>
          <p>{fmt(t.about, v)}</p>
          <h2>{t.howTitle}</h2>
          <ul>{t.how.map((line) => <li key={line}>{fmt(line, v)}</li>)}</ul>
          <h2>{fmt(t.themesTitle, v)}</h2>
          <ul>
            {THEMES.map((th) => <li key={th}><b>{c.themes[th].question}</b> {c.themes[th].intro}</li>)}
          </ul>
          <h2>{t.nearbyTitle}</h2>
          <ul>
            {nearbyCities(city).map((n) => (
              <li key={n.slug}><Link href={localePath(locale, `/city/${n.slug}`)} prefetch={false}>{n.name}</Link>, {countryName(n.country, locale)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
