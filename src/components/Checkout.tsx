"use client";

import { useId, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData } from "@/lib/free-types";
import { ADDON_PRICE_CENTS, PRODUCTS, addonOptions, type ProductId, type ReportId } from "@/lib/products";

export type CheckoutText = {
  checkout: Messages["checkout"];
  form: Messages["form"];
  products: Messages["products"];
  consent: string;
};

const euro = (cents: number, locale: string) =>
  new Intl.NumberFormat(locale === "en" ? "en-IE" : locale, { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

export function Checkout({
  product: initialProduct, birth, partner, locale, text, returnPath, allowBundle = true,
}: {
  product: ProductId;
  birth: BirthData;
  partner?: BirthData;
  locale: string;
  text: CheckoutText;
  returnPath: string;
  allowBundle?: boolean;
}) {
  const id = useId();
  const { checkout: t, form: f, products: p } = text;
  const [product, setProduct] = useState<ProductId>(initialProduct);
  const [addon, setAddon] = useState<ReportId | "">("");
  const [name, setName] = useState(birth.name === "You" ? "" : birth.name);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const options = addonOptions(product);
  const total = PRODUCTS[product].priceCents + (addon ? ADDON_PRICE_CENTS : 0);
  const needsMap = PRODUCTS[product].reports.includes("map") || addon === "map";
  const mapBlocked = needsMap && !birth.time;
  const bundleAvailable = allowBundle && initialProduct !== "couple" && initialProduct !== "bundle";

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = f.errors.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = f.errors.email;
    if (!consent) next.consent = t.consentRequired;
    if (mapBlocked) next.map = t.mapNeedsTime;
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale, product, addon: addon || null, email: email.trim(), name: name.trim(), consent: true, returnPath,
          a: { ...birth, name: name.trim() }, b: partner,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) { window.location.assign(data.url); return; }
      setErrors({ server: data.error === "time_required" ? t.mapNeedsTime : f.errors.server });
    } catch {
      setErrors({ server: f.errors.server });
    }
    setBusy(false);
  }

  return (
    <form className="form" onSubmit={pay} noValidate>
      <h3 style={{ margin: 0 }}>{t.yourOrder}</h3>
      <div className="option" style={{ cursor: "default" }}>
        <span className="grow"><b>{product === "bundle" ? p.bundle.name : p[product].name}</b><br /><span className="muted small">{p[product].short}</span></span>
        <span className="amount">{euro(PRODUCTS[product].priceCents, locale)}</span>
      </div>

      {options.length > 0 ? (
        <div className="field">
          <span className="label">{fill(t.addonTitle, { price: euro(ADDON_PRICE_CENTS, locale) })}</span>
          <div className="options" role="radiogroup">
            <label className="option">
              <input type="radio" name={`${id}-addon`} checked={addon === ""} onChange={() => setAddon("")} />
              <span className="grow">{t.addonNone}</span>
            </label>
            {options.map((r) => (
              <label className="option" key={r}>
                <input type="radio" name={`${id}-addon`} checked={addon === r} onChange={() => setAddon(r)} />
                <span className="grow">{p[r].name}<br /><span className="muted small">{p[r].short}</span></span>
                <span className="amount">+{euro(ADDON_PRICE_CENTS, locale)}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      {bundleAvailable ? (
        <p className="small" style={{ margin: 0 }}>
          {product === "bundle" ? (
            <button type="button" className="linkbtn" onClick={() => { setProduct(initialProduct); setAddon(""); }}>{t.bundleBack}</button>
          ) : (
            <>
              {fill(t.bundleOffer, { price: euro(PRODUCTS.bundle.priceCents, locale) })}.{" "}
              <button type="button" className="linkbtn" onClick={() => { setProduct("bundle"); setAddon(""); }}>{t.bundleSwitch}</button>
            </>
          )}
        </p>
      ) : null}
      {mapBlocked ? <p className="error">{t.mapNeedsTime}</p> : null}

      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-name`}>{f.name}</label>
          <input id={`${id}-name`} className="input" autoComplete="given-name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
          {errors.name ? <p className="error">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>{f.email}</label>
          <input id={`${id}-email`} className="input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
          {errors.email ? <p className="error">{errors.email}</p> : <p className="help">{f.emailHelp}</p>}
        </div>
      </div>

      <div>
        <label className="check consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent} />
          <span>{text.consent}</span>
        </label>
        {errors.consent ? <p className="error">{errors.consent}</p> : null}
      </div>

      <div className="totals">
        <span>{t.total} <span className="muted small" style={{ fontWeight: 400 }}>{t.inclVat}</span></span>
        <span className="price">{euro(total, locale)}</span>
      </div>
      {errors.server ? <p className="error" role="alert">{errors.server}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>{busy ? t.paying : fill(t.pay, { price: euro(total, locale) })}</button>
      <p className="muted small center" style={{ margin: 0 }}>{t.secure} {t.delivery}</p>
    </form>
  );
}
