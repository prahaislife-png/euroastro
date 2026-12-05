import type { Metadata } from "next";
import { GiftForm } from "@/components/GiftForms";
import { getMessages, localePath, toLocale } from "@/i18n";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/gift">): Promise<Metadata> {
  const t = getMessages(toLocale((await params).lang)).gift;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/gift">) {
  const locale = await pageLocale(params);
  const m = getMessages(locale);
  return (
    <section className="hero">
      <div className="wrap narrow">
        <p className="kicker">{m.nav.gift}</p>
        <h1>{m.gift.title}</h1>
        <p className="lead">{m.gift.lead}</p>
        <div style={{ marginTop: 24 }}>
          <GiftForm locale={locale} text={{ gift: m.gift, form: m.form, checkout: m.checkout, products: m.products, returnPath: localePath(locale, "/gift") }} />
        </div>
      </div>
    </section>
  );
}
