import type { Metadata } from "next";
import { Landing } from "@/components/Landing";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/couple">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).landingCouple;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/couple">) {
  const locale = await pageLocale(params);
  const t = getMessages(locale).landingCouple;
  return (
    <Landing locale={locale} kind="couple" title={t.title} lead={t.lead} offerTitle={t.offerTitle} includes={t.includes}
      returnPath={localePath(locale, "/couple")} art={{ name: "couple", width: 960, height: 960 }} />
  );
}
