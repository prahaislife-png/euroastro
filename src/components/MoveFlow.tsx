"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData, MoveView } from "@/lib/free-types";
import { BirthFields, draftFromBirth, emptyDraft, loadStoredBirth, storeBirth, validateDraft, type BirthDraft } from "./BirthFields";
import { Checkout, type CheckoutText } from "./Checkout";
import { Explain } from "./Explain";

export type MoveText = CheckoutText & {
  monthNames: string[];
  unlock: Messages["unlock"];
  result: Messages["result"];
  t: {
    signalTitle: string; score: string; natalTitle: string; yearTitle: string; windowsTitle: string; windowsNone: string;
    citiesTitle: string; citiesIntro: string; needsTime: string; western: string; notAdvice: string; offerTitle: string;
    includes: string[]; lineFor: Record<string, string>; work: string; home: string; start: string; submit: string;
  };
  price: string;
  cityBase: string;
  samplePath: string;
  sampleLink: string;
  returnPath: string;
};

export function MoveFlow({ locale, text }: { locale: string; text: MoveText }) {
  const f = text.form, t = text.t;
  const [draft, setDraft] = useState<BirthDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [birth, setBirth] = useState<BirthData | null>(null);
  const [view, setView] = useState<MoveView | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = loadStoredBirth();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring device-local data after mount
    if (stored) setDraft(draftFromBirth(stored));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateDraft(draft, f, { needName: false, needTime: false });
    setErrors(v.errors);
    if (!v.birth) return;
    setBusy(true); setServerError("");
    try {
      const res = await fetch("/api/free", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "move", locale, a: v.birth }) });
      if (!res.ok) throw new Error("bad response");
      setView((await res.json()) as MoveView);
      setBirth(v.birth); storeBirth(v.birth);
      setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setServerError(f.errors.server);
    }
    setBusy(false);
  }

  if (!view || !birth) {
    return (
      <form className="panel form" onSubmit={submit} noValidate>
        <BirthFields value={draft} onChange={setDraft} errors={errors} f={f} monthNames={text.monthNames} showName={false} unlock={text.unlock} />
        {serverError ? <p className="error" role="alert">{serverError}</p> : null}
        <button className="btn block" type="submit" disabled={busy}>{busy ? f.loading : t.submit}</button>
        <p className="muted small" style={{ margin: 0 }}>{t.western}</p>
      </form>
    );
  }

  const circumference = 2 * Math.PI * 52;
  return (
    <div ref={ref} className="stack" style={{ scrollMarginTop: 16 }}>
      <div className="panel">
        <p className="kicker">{t.signalTitle}</p>
        <div className="meter-row">
          <svg className="meter" viewBox="0 0 120 120" role="img" aria-label={t.score.replace("{score}", String(view.score))}>
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e8bb6a" strokeWidth="6" strokeLinecap="round" transform="rotate(-90 60 60)"
              strokeDasharray={circumference} strokeDashoffset={circumference * (1 - view.score / 100)} className="meter-arc" />
            <text x="60" y="58" textAnchor="middle" dominantBaseline="central" className="meter-num">{view.score}</text>
            <text x="60" y="84" textAnchor="middle" className="meter-of">/ 100</text>
          </svg>
          <h2>{view.band}</h2>
        </div>
        <p className="band-text">{view.bandText}</p>
        {!view.timeKnown ? <p className="notice" style={{ marginTop: 16 }}>{t.needsTime}</p> : null}

        <div className="grid two" style={{ marginTop: 22 }}>
          <div>
            <p className="kicker" style={{ marginBottom: 8 }}>{t.natalTitle}</p>
            <ul className="reasons">{view.natal.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <p className="kicker" style={{ marginBottom: 8 }}>{t.yearTitle}</p>
            <ul className="reasons">{view.year.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>

        <p className="kicker" style={{ margin: "22px 0 8px" }}>{t.windowsTitle}</p>
        {view.windows.length ? (
          <div className="chips" style={{ marginBottom: 0 }}>{view.windows.map((w) => <span key={w} className="chip static">{w}</span>)}</div>
        ) : <p className="muted" style={{ margin: 0 }}>{t.windowsNone}</p>}

        <Explain todo={view.remedies} labels={text.result} />
        <p className="small" style={{ margin: "14px 0 0" }}>
          <button type="button" className="linkbtn" onClick={() => setView(null)}>{f.change}</button>
        </p>
      </div>

      {view.cities.length ? (
        <div className="panel">
          <p className="kicker">{t.citiesTitle}</p>
          <p className="muted">{t.citiesIntro}</p>
          <div className="stack">
            {view.cities.map((c, i) => (
              <div className="city-card" key={c.slug}>
                <div className="city-head">
                  <span className="rank">0{i + 1}</span>
                  <h3><Link href={`${text.cityBase}/${c.slug}`} prefetch={false}>{c.name}</Link> <span className="muted">{c.country}</span></h3>
                  <b>{c.fit}</b>
                </div>
                <p className="muted small" style={{ margin: "0 0 8px" }}>{t.work} {c.work} {"·"} {t.home} {c.home} {"·"} {t.start} {c.start}</p>
                {c.lines.map((l) => (
                  <p key={`${l.id}-${l.angle}`} style={{ margin: "0 0 8px" }}>
                    <span className={`orb ${l.id}`} style={{ fontSize: 15, marginRight: 8 }} aria-hidden="true" />
                    <b>{l.planet} {l.angle}</b> <span className="muted">{l.km} km, {t.lineFor[l.theme]}.</span> {l.note}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="split" id="order">
        <div>
          <h2>{t.offerTitle}</h2>
          <ul className="checks">{t.includes.map((i) => <li key={i}>{i}</li>)}</ul>
          <p className="price">{text.price}<small>{text.checkout.inclVat}</small></p>
          <p><Link href={text.samplePath} prefetch={false}>{text.sampleLink}</Link></p>
          <p className="muted small">{t.notAdvice}</p>
        </div>
        <div className="panel">
          <Checkout product="move" birth={birth} locale={locale} text={text} returnPath={text.returnPath} allowBundle={false} />
        </div>
      </div>
    </div>
  );
}
