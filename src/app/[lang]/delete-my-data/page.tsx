import type { Metadata } from "next";
import { EraseForm } from "@/components/SimpleForms";
import { getMessages, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/delete-my-data">): Promise<Metadata> {
  return { title: getMessages(toLocale((await params).lang)).erase.metaTitle, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/[lang]/delete-my-data">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale);
  return (
    <section className="hero">
      <div className="wrap narrow">
        <h1>{m.erase.title}</h1>
        <p className="lead">{m.erase.lead}</p>
        <EraseForm locale={locale} t={m.erase} f={m.form} />
      </div>
    </section>
  );
}
