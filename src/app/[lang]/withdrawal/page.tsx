import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPage";
import { getContent } from "@/content";
import { toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/withdrawal">): Promise<Metadata> {
  return { title: getContent(toLocale((await params).lang)).legal.withdrawal.title };
}

export default async function Page({ params }: PageProps<"/[lang]/withdrawal">) {
  return <LegalPageView locale={await pageLocale(params)} page="withdrawal" />;
}
