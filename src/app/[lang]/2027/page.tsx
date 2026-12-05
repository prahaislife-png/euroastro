import type { Metadata } from "next";
import { Landing } from "@/components/Landing";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/2027">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).landing2027;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/2027">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).landing2027;
  return (
    <Landing locale={locale} kind="year2027" title={t.title} lead={t.lead} offerTitle={t.offerTitle} includes={t.includes}
      returnPath={localePath(locale, "/2027")} note={t.sampleNote} art={{ name: "astronomer", width: 800, height: 1000 }} />
  );
}
