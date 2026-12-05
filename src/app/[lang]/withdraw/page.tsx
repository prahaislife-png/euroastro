import type { Metadata } from "next";
import Link from "next/link";
import { WithdrawForm } from "@/components/SimpleForms";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/withdraw">): Promise<Metadata> {
  return { title: getMessages(toLocale((await params).lang)).withdraw.metaTitle };
}

export default async function Page({ params }: PageProps<"/[lang]/withdraw">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale);
  return (
    <section className="hero">
      <div className="wrap narrow">
        <h1>{m.withdraw.title}</h1>
        <p className="lead">{m.withdraw.lead}</p>
        <p><Link href={localePath(locale, "/withdrawal")}>{m.withdraw.infoLink}</Link></p>
        <WithdrawForm locale={locale} t={m.withdraw} f={m.form} />
      </div>
    </section>
  );
}
