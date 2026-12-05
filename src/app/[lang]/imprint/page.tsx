import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPage";
import { getContent } from "@/content";
import { toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/imprint">): Promise<Metadata> {
  return { title: getContent(toLocale((await params).lang)).legal.imprint.title };
}

export default async function Page({ params }: PageProps<"/[lang]/imprint">) {
  return <LegalPageView locale={await pageLocale(params)} page="imprint" />;
}
