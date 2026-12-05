"use client";

import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData, FreeChart, SignTile, Teaser2027, TeaserCouple } from "@/lib/free-types";
import { BirthFields, draftFromBirth, emptyDraft, loadStoredBirth, storeBirth, validateDraft, type BirthDraft } from "./BirthFields";
import { Checkout, type CheckoutText } from "./Checkout";

export type FlowText = CheckoutText & {
  monthNames: string[];
  landing2027: Messages["landing2027"];
  landingCouple: Messages["landingCouple"];
  chart: Messages["chart"];
  cancelled: string;
  unlock: Messages["unlock"];
};

type Kind = "year2027" | "portrait" | "couple";
type Preview =
  | { kind: "year2027"; data: Teaser2027 }
  | { kind: "portrait"; data: FreeChart }
  | { kind: "couple"; data: TeaserCouple };

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

export function SignTiles({ items }: { items: { label: string; tile: SignTile | null; fallback?: string; orb?: string }[] }) {
  return (
    <div className="tiles">
      {items.map((it) => (
        <div className="tile" key={it.label}>
          <span>{it.label}</span>
          {it.tile ? (
            <>
              <b>{it.orb ? <span className={`orb ${it.orb}`} aria-hidden="true" /> : null}{it.tile.name} <span className="glyph" aria-hidden="true">{it.tile.glyph}</span></b>
              <p>{it.tile.text}</p>
            </>
          ) : (
            <p>{it.fallback}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function ReportFlow({ kind, locale, text, returnPath }: { kind: Kind; locale: string; text: FlowText; returnPath: string }) {
  const f = text.form;
  const [draft, setDraft] = useState<BirthDraft>(emptyDraft);
  const [partner, setPartner] = useState<BirthDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [partnerErrors, setPartnerErrors] = useState<Record<string, string>>({});
  const [birth, setBirth] = useState<BirthData | null>(null);
  const [partnerBirth, setPartnerBirth] = useState<BirthData | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [cancelled, setCancelled] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = loadStoredBirth();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring device-local data after mount
    if (stored) setDraft(draftFromBirth(stored));
    if (new URLSearchParams(window.location.search).get("cancelled")) setCancelled(true);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const a = validateDraft(draft, f, { needName: kind === "couple", needTime: false });
    const b = kind === "couple" ? validateDraft(partner, f, { needName: true, needTime: false }) : null;
    setErrors(a.errors);
    setPartnerErrors(b?.errors ?? {});
    if (!a.birth || (b && !b.birth)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: kind === "portrait" ? "chart" : kind, locale, a: a.birth, b: b?.birth }),
      });
      if (!res.ok) throw new Error("bad response");
      const data: unknown = await res.json();
      storeBirth(a.birth);
      setBirth(a.birth);
      setPartnerBirth(b?.birth ?? null);
      setPreview({ kind, data } as Preview);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setServerError(f.errors.server);
    }
    setBusy(false);
  }

  if (preview && birth) {
    return (
      <div ref={resultRef} className="stack" style={{ scrollMarginTop: 16 }}>
        <div className="panel">
          <p className="kicker">{kind === "couple" ? text.landingCouple.previewTitle : text.landing2027.previewTitle}</p>
          {preview.kind === "year2027" ? (
            <>
              <SignTiles items={[
                { label: text.landing2027.sun, tile: preview.data.sun, orb: "sun" },
                { label: text.landing2027.moon, tile: preview.data.moon, fallback: text.chart.moonUncertainText, orb: "moon" },
              ]} />
              <div className="tile headline">
                <span>{text.landing2027.headline}</span>
                {preview.data.headline ? (
                  <>
                    <div className="transit-diagram" aria-hidden="true">
                      <span className={`orb ${preview.data.headline.transit}`} />
                      <span className="line"><span>{preview.data.headline.aspect}</span></span>
                      <span className={`orb ${preview.data.headline.natal}`} />
                    </div>
                    <b>{preview.data.headline.title}</b>
                    {preview.data.headline.dates.length ? (
                      <p>{fill(text.landing2027.headlineDates, { dates: preview.data.headline.dates.join(", ") })}</p>
                    ) : null}
                    <p>{preview.data.headline.meaning}</p>
                    <p className="muted small">{text.landing2027.headlineLocked}</p>
                  </>
                ) : (
                  <p>{text.landing2027.headlineNone}</p>
                )}
              </div>
            </>
          ) : null}
          {preview.kind === "portrait" ? (
            <>
              <SignTiles items={[
                { label: fill(text.chart.sunIn, { sign: "" }).trim().replace(/ in$/, ""), tile: preview.data.sun, orb: "sun" },
                { label: text.chart.moonUncertain, tile: preview.data.moon, fallback: text.chart.moonUncertainText, orb: "moon" },
                { label: text.chart.risingUnknown, tile: preview.data.rising, fallback: text.chart.risingUnknownText, orb: "asc" },
              ]} />
              <div className="wheel" dangerouslySetInnerHTML={{ __html: preview.data.wheel }} />
            </>
          ) : null}
          {preview.kind === "couple" && partnerBirth ? (
            <>
              <h3>{fill(text.landingCouple.pair, { a: birth.name, b: partnerBirth.name })}</h3>
              <SignTiles items={[
                { label: `${birth.name}: ${text.landing2027.sun.replace(/^Your /, "")}`, tile: preview.data.a.sun, orb: "sun" },
                { label: `${partnerBirth.name}: ${text.landing2027.sun.replace(/^Your /, "")}`, tile: preview.data.b.sun, orb: "sun" },
              ]} />
              <div className="tile headline">
                <span>{text.landingCouple.strongest}</span>
                <b>{preview.data.strongest}</b>
                <p className="muted">{text.landingCouple.strongestLocked}</p>
              </div>
            </>
          ) : null}
          <p className="small" style={{ margin: "14px 0 0" }}>
            <button type="button" className="linkbtn" onClick={() => setPreview(null)}>{f.change}</button>
          </p>
        </div>
        <div className="panel" id="order">
          <Checkout product={kind} birth={birth} partner={partnerBirth ?? undefined} locale={locale} text={text} returnPath={returnPath} />
        </div>
      </div>
    );
  }

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      {cancelled ? <p className="notice">{text.cancelled}</p> : null}
      <BirthFields value={draft} onChange={setDraft} errors={errors} f={f} monthNames={text.monthNames}
        showName={kind === "couple"} legend={kind === "couple" ? f.yourTitle : undefined} unlock={kind === "couple" ? undefined : text.unlock} />
      {kind === "couple" ? (
        <>
          <hr style={{ border: 0, borderTop: "1px solid var(--rule)", width: "100%", margin: "4px 0" }} />
          <BirthFields value={partner} onChange={setPartner} errors={partnerErrors} f={f} monthNames={text.monthNames} showName legend={f.partnerTitle} />
        </>
      ) : null}
      {serverError ? <p className="error" role="alert">{serverError}</p> : null}
      <button className="btn block" type="submit" disabled={busy}>
        {busy ? f.loading : kind === "couple" ? f.submitCouple : kind === "portrait" ? f.submitChart : f.submitTeaser}
      </button>
    </form>
  );
}
