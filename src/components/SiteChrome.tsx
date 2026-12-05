import Link from "next/link";
import { getMessages, localePath, type Locale } from "@/i18n";

function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.2" fill="#b08535" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const links = [
    { href: "/2027", label: m.nav.year2027 },
    { href: "/map", label: m.nav.map },
    { href: "/portrait", label: m.nav.portrait },
    { href: "/couple", label: m.nav.couple },
    { href: "/move-to-europe", label: m.nav.move },
    { href: "/chart", label: m.nav.chart },
    { href: "/gift", label: m.nav.gift },
  ];
  const items = links.map((l) => (
    <Link key={l.href} href={localePath(locale, l.href)} prefetch={false}>
      {l.label}
    </Link>
  ));
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href={localePath(locale, "/")} className="brand" prefetch={false}>
          <Mark />
          {m.brand}
        </Link>
        <nav className="nav nav-desktop" aria-label={m.nav.menu}>
          {items}
        </nav>
        <details className="nav-toggle">
          <summary>{m.nav.menu}</summary>
          <nav className="nav" aria-label={m.nav.menu}>
            {items}
          </nav>
        </details>
      </div>
    </header>
  );
}

function FooterLink({ locale, href, children }: { locale: Locale; href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={localePath(locale, href)} prefetch={false}>
        {children}
      </Link>
    </li>
  );
}

export function SiteFooter({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <p className="brand" style={{ color: "#fff", marginBottom: 10 }}>
              <Mark />
              {m.brand}
            </p>
            <p>{m.disclaimer}</p>
          </div>
          <div>
            <h2>{m.footer.products}</h2>
            <ul>
              <FooterLink locale={locale} href="/2027">{m.nav.year2027}</FooterLink>
              <FooterLink locale={locale} href="/map">{m.nav.map}</FooterLink>
              <FooterLink locale={locale} href="/portrait">{m.nav.portrait}</FooterLink>
              <FooterLink locale={locale} href="/couple">{m.nav.couple}</FooterLink>
              <FooterLink locale={locale} href="/move-to-europe">{m.nav.move}</FooterLink>
              <FooterLink locale={locale} href="/gift">{m.nav.gift}</FooterLink>
            </ul>
          </div>
          <div>
            <h2>{m.footer.explore}</h2>
            <ul>
              <FooterLink locale={locale} href="/chart">{m.nav.chart}</FooterLink>
              <FooterLink locale={locale} href="/duo">{m.nav.duo}</FooterLink>
              <FooterLink locale={locale} href="/city">{m.nav.cities}</FooterLink>
              <FooterLink locale={locale} href="/account">{m.nav.account}</FooterLink>
            </ul>
          </div>
          <div>
            <h2>{m.footer.company}</h2>
            <ul>
              <FooterLink locale={locale} href="/withdraw">{m.footer.withdraw}</FooterLink>
              <FooterLink locale={locale} href="/delete-my-data">{m.footer.deleteData}</FooterLink>
              <FooterLink locale={locale} href="/terms">{m.footer.terms}</FooterLink>
              <FooterLink locale={locale} href="/privacy">{m.footer.privacy}</FooterLink>
              <FooterLink locale={locale} href="/withdrawal">{m.footer.withdrawal}</FooterLink>
              <FooterLink locale={locale} href="/imprint">{m.footer.imprint}</FooterLink>
            </ul>
          </div>
        </div>
        <p className="fine">
          {m.footer.prices} {m.footer.data}
        </p>
      </div>
    </footer>
  );
}
