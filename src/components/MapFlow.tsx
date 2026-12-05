"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData, FreeDuo, FreeMap } from "@/lib/free-types";
import type { Theme } from "@/lib/engine/lines";
import { BirthFields, draftFromBirth, emptyDraft, loadStoredBirth, storeBirth, validateDraft, type BirthDraft } from "./BirthFields";
import { Checkout, type CheckoutText } from "./Checkout";
import { EuropeMap, type MapText } from "./EuropeMap";
import { Explain } from "./Explain";

export type MapFlowText = CheckoutText & MapText & {
  monthNames: string[];
  duo: Messages["duo"];
  includes: string[];
  price: string;
  duoPath: string;
  returnPath: string;
  samplePath: string;
  sampleLink: string;
};

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
const THEMES: Theme[] = ["love", "career", "rest", "growth"];

export function MapFlow({ mode, locale, text }: { mode: "single" | "duo"; locale: string; text: MapFlowText }) {
  const f = text.form;
  const [draft, setDraft] = useState<BirthDraft>(emptyDraft);
  const [partner, setPartner] = useState<BirthDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [partnerErrors, setPartnerErrors] = useState<Record<string, string>>({});
  const [birth, setBirth] = useState<BirthData | null>(null);
  const [partnerBirth, setPartnerBirth] = useState<BirthData | null>(null);
  const [single, setSingle] = useState<FreeMap | null>(null);
  const [duo, setDuo] = useState<FreeDuo | null>(null);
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
    setServerError("");
    const a = validateDraft(draft, f, { needName: mode === "duo", needTime: true });
    const b = mode === "duo" ? validateDraft(partner, f, { needName: true, needTime: true }) : null;
    setErrors(a.errors); setPartnerErrors(b?.errors ?? {});
    if (!a.birth || (b && !b.birth)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/free", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: mode === "duo" ? "duo" : "map", locale, a: a.birth, b: b?.birth }),
      });
      if (!res.ok) throw new Error("bad response");
      const data: unknown = await res.json();
      storeBirth(a.birth); setBirth(a.birth); setPartnerBirth(b?.birth ?? null);
      if (mode === "duo") setDuo(data as FreeDuo); else setSingle(data as FreeMap);
      setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setServerError(f.errors.server);
    }
    setBusy(false);
  }

  if (birth && (single || duo)) {
    return (
      <div ref={ref} className="stack" style={{ scrollMarginTop: 16 }}>
        {single ? <EuropeMap layers={[{ name: birth.name, data: single }]} text={text} /> : null}
        {duo && partnerBirth ? (
          <>
            <EuropeMap text={text} layers={[
              { name: fill(text.duo.person, { name: birth.name }), data: duo.a },
              { name: fill(text.duo.person, { name: partnerBirth.name }), data: duo.b, faint: true },
            ]} />
            <div className="panel">
              <p className="kicker">{text.duo.bestTitle}</p>
              <h2 style={{ fontSize: "1.9rem" }}>
                {duo.top ? fill(text.duo.summary, { city: duo.top.name, themes: duo.top.themes.map((th) => text.themes[th].toLowerCase()).join(", ") }) : text.duo.summaryNone}
              </h2>
              <p className="muted">{text.duo.bestHelp}</p>
              <div className="grid two">
                {THEMES.map((th) => (
                  <div key={th}>
                    <p className={`tag ${th}`} style={{ marginBottom: 12 }}>{text.themes[th]}</p>
                    {duo.best[th].length ? (
                      <div className="stack">
                        {duo.best[th].map((c, i) => (
                          <div className="city-card" key={c.slug}>
                            <div className="city-head">
                              <span className="rank">0{i + 1}</span>
                              <h3><Link href={`${text.cityBase}/${c.slug}`} prefetch={false}>{c.name}</Link></h3>
                            </div>
                            {([[birth.name, c.a], [partnerBirth.name, c.b]] as const).map(([who, side]) => (
                              <p className="small" key={who} style={{ margin: "6px 0 0" }}>
                                <b>{who}:</b> {side ? <>{side.meaning} <span className="muted">({side.lines.join("; ")})</span></> : <span className="muted">{text.duo.noLines}</span>}
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : <p className="muted small">{text.duo.none}</p>}
                  </div>
                ))}
              </div>
              <Explain todo={text.duo.todo} labels={text.result} />
            </div>
          </>
        ) : null}
        <p className="small" style={{ margin: 0 }}>
          <button type="button" className="linkbtn" onClick={() => { setSingle(null); setDuo(null); }}>{f.change}</button>
          {mode === "single" ? <>{" · "}<Link href={text.duoPath} prefetch={false}>{text.map.duoCta}</Link></> : null}
        </p>
        <div className="split" id="order">
          <div>
            <h2>{text.map.offerTitle}</h2>
            <p className="lead">{text.map.offerLead}</p>
            <ul className="checks">{text.includes.map((i) => <li key={i}>{i}</li>)}</ul>
            <p className="price">{text.price}<small>{text.checkout.inclVat}</small></p>
            <p><Link href={text.samplePath} prefetch={false}>{text.sampleLink}</Link></p>
          </div>
          <div className="panel">
            <Checkout product="map" birth={birth} locale={locale} text={text} returnPath={text.returnPath} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="panel form narrow" onSubmit={submit} noValidate style={{ margin: "0 auto" }}>
      <p className="notice" style={{ margin: 0 }}>{text.map.needsTime}</p>
      <BirthFields value={draft} onChange={setDraft} errors={errors} f={f} monthNames={text.monthNames} showName={mode === "duo"} timeRequired
        legend={mode === "duo" ? f.yourTitle : undefined} />
      {mode === "duo" ? (
        <>
          <hr style={{ border: 0, borderTop: "1px solid var(--rule)", width: "100%", margin: "4px 0" }} />
          <BirthFields value={partner} onChange={setPartner} errors={partnerErrors} f={f} monthNames={text.monthNames} showName timeRequired legend={f.partnerTitle} />
        </>
      ) : null}
      {serverError ? <p className="error" role="alert">{serverError}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>{busy ? f.loading : f.submitMap}</button>
    </form>
  );
}
