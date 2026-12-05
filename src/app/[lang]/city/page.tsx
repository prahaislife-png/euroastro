import type { Metadata } from "next";
import Link from "next/link";
import { getMessages, localePath, toLocale } from "@/i18n";
import { CITIES, countryName } from "@/lib/cities";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/city">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).cities;
  return { title: t.indexTitle, description: t.indexLead };
}

export default async function Page({ params }: PageProps<"/[lang]/city">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).cities;
  const groups = new Map<string, typeof CITIES>();
  for (const c of CITIES) {
    const name = countryName(c.country, locale);
    groups.set(name, [...(groups.get(name) ?? []), c]);
  }
  const sorted = [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], locale));
  return (
    <section className="hero">
      <div className="wrap">
        <h1>{t.indexTitle}</h1>
        <p className="lead">{t.indexLead}</p>
        <div className="grid three" style={{ marginTop: 24 }}>
          {sorted.map(([country, cities]) => (
            <div key={country} className="card">
              <h3>{country}</h3>
              <p style={{ margin: 0, lineHeight: 2 }}>
                {cities.map((c, i) => (
                  <span key={c.slug}>{i ? ", " : ""}<Link href={localePath(locale, `/city/${c.slug}`)} prefetch={false}>{c.name}</Link></span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
