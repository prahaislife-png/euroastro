"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/i18n";

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, data };
}

export function WithdrawForm({ locale, t, f }: { locale: string; t: Messages["withdraw"]; f: Messages["form"] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("order");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill from the link in the order email
    if (q) setOrder(`#${q.replace(/\D/g, "")}`);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = f.errors.name;
    if (!emailOk(email)) next.email = f.errors.email;
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const { ok, data } = await post("/api/withdraw", { locale, name, email, order, message: [t.statement, message].filter(Boolean).join("\n\n") });
      if (ok) setSent(typeof data.receivedAt === "string" ? data.receivedAt : new Date().toISOString());
      else setErrors({ server: f.errors.server });
    } catch {
      setErrors({ server: f.errors.server });
    }
    setBusy(false);
  }

  if (sent) {
    const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long", timeStyle: "short" }).format(new Date(sent));
    return (
      <div className="panel" role="status">
        <h2>{t.sentTitle}</h2>
        <p style={{ margin: 0 }}>{fill(t.sent, { email: email.trim(), date })}</p>
      </div>
    );
  }
  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="w-name">{t.name}</label>
        <input id="w-name" className="input" autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
        {errors.name ? <p className="error">{errors.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="w-email">{t.email}</label>
        <input id="w-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
        {errors.email ? <p className="error">{errors.email}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="w-order">{t.order}</label>
        <input id="w-order" className="input" maxLength={60} value={order} onChange={(e) => setOrder(e.target.value)} />
        <p className="help">{t.orderHelp}</p>
      </div>
      <div className="field">
        <label htmlFor="w-message">{t.message}</label>
        <textarea id="w-message" className="input" maxLength={1800} value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      <p className="notice" style={{ margin: 0 }}>{t.statement}</p>
      {errors.server ? <p className="error" role="alert">{errors.server}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>{busy ? f.loading : t.submit}</button>
    </form>
  );
}

export function EraseForm({ locale, t, f }: { locale: string; t: Messages["erase"]; f: Messages["form"] }) {
  const [link, setLink] = useState<{ c: string; t: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "requested" | "invalid">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = q.get("c"), tok = q.get("t");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the signed link after mount
    if (c && tok) setLink({ c, t: tok });
    setReady(true);
  }, []);

  if (!ready) return <div className="spinner" role="status" aria-label={f.loading} />;
  if (state === "done") return <div className="panel" role="status"><h2>{t.doneTitle}</h2><p style={{ margin: 0 }}>{t.done}</p></div>;
  if (state === "requested") return <div className="panel" role="status"><p style={{ margin: 0 }}>{t.requested}</p></div>;

  if (link && state !== "invalid") {
    return (
      <div className="panel stack">
        <h2>{t.confirmTitle}</h2>
        <p>{t.confirmText}</p>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button className="btn" type="button" disabled={state === "busy"} onClick={async () => {
          setState("busy");
          try {
            const { ok } = await post("/api/erase", link);
            setState(ok ? "done" : "invalid");
          } catch { setState("idle"); setError(f.errors.server); }
        }}>{state === "busy" ? f.loading : t.confirm}</button>
      </div>
    );
  }
  return (
    <form className="panel form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      if (!emailOk(email)) { setError(f.errors.email); return; }
      setError(""); setState("busy");
      try {
        const { ok } = await post("/api/erase", { email, locale });
        if (ok) setState("requested"); else { setState("idle"); setError(f.errors.server); }
      } catch { setState("idle"); setError(f.errors.server); }
    }}>
      {state === "invalid" ? <p className="notice">{t.invalid}</p> : null}
      <h2 style={{ margin: 0 }}>{t.requestTitle}</h2>
      <p style={{ margin: 0 }}>{t.requestText}</p>
      <div className="field">
        <label htmlFor="e-email">{f.email}</label>
        <input id="e-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error ? <p className="error">{error}</p> : null}
      </div>
      <button className="btn block" type="submit" disabled={state === "busy"}>{state === "busy" ? f.loading : t.request}</button>
    </form>
  );
}
