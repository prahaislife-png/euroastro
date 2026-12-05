"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/i18n";
import { PRODUCTS, type ProductId } from "@/lib/products";
import { BirthFields, emptyDraft, validateDraft, type BirthDraft } from "./BirthFields";

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const euro = (cents: number, locale: string) =>
  new Intl.NumberFormat(locale === "en" ? "en-IE" : locale, { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);

type GiftText = { gift: Messages["gift"]; form: Messages["form"]; checkout: Messages["checkout"]; products: Messages["products"]; returnPath: string };
const GIFTABLE: ProductId[] = ["year2027", "map", "portrait", "bundle"];

export function GiftForm({ locale, text }: { locale: string; text: GiftText }) {
  const { gift: g, form: f, checkout: t, products: p } = text;
  const [product, setProduct] = useState<ProductId>("year2027");
  const [v, setV] = useState({ recipientName: "", recipientEmail: "", deliverOn: "", message: "", name: "", email: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [today, setToday] = useState("");
  const set = (patch: Partial<typeof v>) => setV((x) => ({ ...x, ...patch }));

  useEffect(() => {
    const d = new Date().toISOString().slice(0, 10);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today's date is only known in the browser
    setToday(d);
    setV((x) => (x.deliverOn ? x : { ...x, deliverOn: d }));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!v.recipientName.trim()) next.recipientName = f.errors.name;
    if (!emailOk(v.recipientEmail)) next.recipientEmail = f.errors.email;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.deliverOn) || v.deliverOn < today) next.deliverOn = f.errors.date;
    if (!v.name.trim()) next.name = f.errors.name;
    if (!emailOk(v.email)) next.email = f.errors.email;
    if (!consent) next.consent = t.consentRequired;
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale, product, name: v.name.trim(), email: v.email.trim(), consent: true, returnPath: text.returnPath,
          gift: { recipientName: v.recipientName.trim(), recipientEmail: v.recipientEmail.trim(), deliverOn: v.deliverOn, message: v.message.trim() },
        }),
      });
      const data = (await res.json()) as { url?: string };
      if (data.url) { window.location.assign(data.url); return; }
      setErrors({ server: f.errors.server });
    } catch {
      setErrors({ server: f.errors.server });
    }
    setBusy(false);
  }

  const field = (key: keyof typeof v, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, help?: string) => (
    <div className="field">
      <label htmlFor={`g-${key}`}>{label}</label>
      <input id={`g-${key}`} className="input" value={v[key]} onChange={(e) => set({ [key]: e.target.value })} aria-invalid={!!errors[key]} {...props} />
      {errors[key] ? <p className="error">{errors[key]}</p> : help ? <p className="help">{help}</p> : null}
    </div>
  );

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <div className="field">
        <span className="label">{g.choose}</span>
        <div className="options" role="radiogroup">
          {GIFTABLE.map((id) => (
            <label className="option" key={id}>
              <input type="radio" name="gift-product" checked={product === id} onChange={() => setProduct(id)} />
              <span className="grow">{p[id].name}<br /><span className="muted small">{p[id].short}</span></span>
              <span className="amount">{euro(PRODUCTS[id].priceCents, locale)}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="field-row">
        {field("recipientName", g.recipientName, { maxLength: 80 })}
        {field("recipientEmail", g.recipientEmail, { type: "email", inputMode: "email" })}
      </div>
      {field("deliverOn", g.deliverOn, { type: "date", min: today }, g.deliverHelp)}
      <div className="field">
        <label htmlFor="g-message">{g.message}</label>
        <textarea id="g-message" className="input" maxLength={600} value={v.message} onChange={(e) => set({ message: e.target.value })} />
      </div>
      <div className="field-row">
        {field("name", g.yourName, { autoComplete: "given-name", maxLength: 80 })}
        {field("email", g.yourEmail, { type: "email", autoComplete: "email", inputMode: "email" }, g.yourEmailHelp)}
      </div>
      <div>
        <label className="check consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent} />
          <span>{g.consent}</span>
        </label>
        {errors.consent ? <p className="error">{errors.consent}</p> : null}
      </div>
      <div className="totals">
        <span>{t.total} <span className="muted small" style={{ fontWeight: 400 }}>{t.inclVat}</span></span>
        <span className="price">{euro(PRODUCTS[product].priceCents, locale)}</span>
      </div>
      {errors.server ? <p className="error" role="alert">{errors.server}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>{busy ? t.paying : fill(t.pay, { price: euro(PRODUCTS[product].priceCents, locale) })}</button>
      <p className="muted small center" style={{ margin: 0 }}>{t.secure}</p>
    </form>
  );
}

export function RedeemForm({
  locale, code, recipientName, needsTime, text,
}: { locale: string; code: string; recipientName: string; needsTime: boolean; text: { gift: Messages["gift"]; form: Messages["form"]; monthNames: string[] } }) {
  const { gift: g, form: f } = text;
  const [draft, setDraft] = useState<BirthDraft>({ ...emptyDraft, name: recipientName });
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const val = validateDraft(draft, f, { needName: true, needTime: needsTime });
    const next: Record<string, string> = { ...val.errors };
    if (!emailOk(email)) next.email = f.errors.email;
    setErrors(next);
    if (!val.birth || Object.keys(next).length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, code, email: email.trim(), a: val.birth }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) { window.location.assign(data.url); return; }
      setErrors({ server: data.error === "redeemed" ? g.redeemed : data.error === "time_required" ? f.errors.timeRequired : f.errors.server });
    } catch {
      setErrors({ server: f.errors.server });
    }
    setBusy(false);
  }

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <BirthFields value={draft} onChange={setDraft} errors={errors} f={f} monthNames={text.monthNames} showName timeRequired={needsTime} />
      <div className="field">
        <label htmlFor="r-email">{f.email}</label>
        <input id="r-email" className="input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
        {errors.email ? <p className="error">{errors.email}</p> : <p className="help">{f.emailHelp}</p>}
      </div>
      {errors.server ? <p className="error" role="alert">{errors.server}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>{busy ? f.loading : g.redeemSubmit}</button>
    </form>
  );
}

export function AccountForm({ locale, t, f }: { locale: string; t: Messages["account"]; f: Messages["form"] }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the query string after mount
    if (new URLSearchParams(window.location.search).get("expired")) setExpired(true);
  }, []);
  if (state === "sent") return <div className="panel" role="status"><p style={{ margin: 0 }}>{t.sent}</p></div>;
  return (
    <form className="panel form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      if (!emailOk(email)) { setError(f.errors.email); return; }
      setError(""); setState("busy");
      try {
        const res = await fetch("/api/account/link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, locale }) });
        if (res.ok) setState("sent"); else { setState("idle"); setError(f.errors.server); }
      } catch { setState("idle"); setError(f.errors.server); }
    }}>
      {expired ? <p className="notice" style={{ margin: 0 }}>{t.invalid}</p> : null}
      <div className="field">
        <label htmlFor="a-email">{f.email}</label>
        <input id="a-email" className="input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error ? <p className="error">{error}</p> : null}
      </div>
      <button className="btn block" type="submit" disabled={state === "busy"}>{state === "busy" ? f.loading : t.submit}</button>
    </form>
  );
}

export function PrintButton({ label }: { label: string }) {
  return <button type="button" className="btn secondary no-print" onClick={() => window.print()}>{label}</button>;
}
