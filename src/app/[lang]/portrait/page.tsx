import type { Metadata } from "next";
import { Landing } from "@/components/Landing";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/portrait">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).landingPortrait;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/portrait">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).landingPortrait;
  return (
    <Landing locale={locale} kind="portrait" title={t.title} lead={t.lead} offerTitle={t.offerTitle} includes={t.includes}
      returnPath={localePath(locale, "/portrait")} art={{ name: "portrait", width: 960, height: 960 }} />
  );
}
