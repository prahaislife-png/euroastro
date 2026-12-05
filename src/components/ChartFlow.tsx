"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData, FreeChart } from "@/lib/free-types";
import { BirthFields, draftFromBirth, emptyDraft, loadStoredBirth, storeBirth, validateDraft, type BirthDraft } from "./BirthFields";
import { SignTiles } from "./ReportFlow";
import { Explain } from "./Explain";

export type ChartText = {
  form: Messages["form"];
  chart: Messages["chart"];
  products: Messages["products"];
  monthNames: string[];
  unlock: Messages["unlock"];
  result: Messages["result"];
  prices: { portrait: string; year2027: string; map: string };
  paths: { portrait: string; year2027: string; map: string };
};

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

export function ChartFlow({ locale, text }: { locale: string; text: ChartText }) {
  const f = text.form, t = text.chart;
  const [draft, setDraft] = useState<BirthDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [birth, setBirth] = useState<BirthData | null>(null);
  const [chart, setChart] = useState<FreeChart | null>(null);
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
    const v = validateDraft(draft, f, { needName: true, needTime: false });
    setErrors(v.errors);
    if (!v.birth) return;
    setBusy(true); setServerError("");
    try {
      const res = await fetch("/api/free", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "chart", locale, a: v.birth }),
      });
      if (!res.ok) throw new Error("bad response");
      setChart((await res.json()) as FreeChart);
      setBirth(v.birth); storeBirth(v.birth);
      setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setServerError(f.errors.server);
    }
    setBusy(false);
  }

  if (!chart || !birth) {
    return (
      <form className="panel form" onSubmit={submit} noValidate>
        <BirthFields value={draft} onChange={setDraft} errors={errors} f={f} monthNames={text.monthNames} showName unlock={text.unlock} />
        {serverError ? <p className="error" role="alert">{serverError}</p> : null}
        <button className="btn block" type="submit" disabled={busy}>{busy ? f.loading : f.submitChart}</button>
      </form>
    );
  }

  const share = `/api/share-card?${new URLSearchParams({
    name: birth.name, sun: chart.sun.sign, ...(chart.moon ? { moon: chart.moon.sign } : {}), ...(chart.rising ? { rising: chart.rising.sign } : {}), locale,
  })}`;
  return (
    <div ref={ref} className="stack" style={{ scrollMarginTop: 16 }}>
      <div className="panel">
        <h2>{fill(t.resultTitle, { name: birth.name })}</h2>
        <SignTiles items={[
          { label: fill(t.sunIn, { sign: chart.sun.name }), tile: chart.sun, orb: "sun" },
          { label: chart.moon ? fill(t.moonIn, { sign: chart.moon.name }) : t.moonUncertain, tile: chart.moon, fallback: t.moonUncertainText, orb: "moon" },
          { label: chart.rising ? fill(t.rising, { sign: chart.rising.name }) : t.risingUnknown, tile: chart.rising, fallback: t.risingUnknownText, orb: "asc" },
        ]} />
        <div className="wheel" dangerouslySetInnerHTML={{ __html: chart.wheel }} />
        <Explain means={chart.meaning} todo={chart.todo} labels={text.result} />
        <h3 style={{ marginTop: 24 }}>{t.tableTitle}</h3>
        <table className="plain">
          <thead><tr><th>{t.planet}</th><th>{t.sign}</th><th>{t.house}</th></tr></thead>
          <tbody>
            {chart.planets.map((p) => (
              <tr key={p.id}>
                <td><span className={`orb ${p.id}`} style={{ fontSize: 16, marginRight: 10 }} aria-hidden="true" />{p.name}</td>
                <td><span className="glyph" aria-hidden="true">{p.signGlyph}</span> {p.sign} {p.degree}</td>
                <td>{p.house ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="btn-row">
          <a className="btn secondary" href={share} download="euroastro-three-signs.png">{t.share}</a>
          <button type="button" className="linkbtn" onClick={() => setChart(null)}>{f.change}</button>
        </div>
      </div>
      <div>
        <h2>{t.nextTitle}</h2>
        <div className="grid three">
          {(["portrait", "year2027", "map"] as const).map((k) => (
            <Link key={k} className="card link" href={text.paths[k]} prefetch={false}>
              <h3>{text.products[k].name}</h3>
              <p className="muted">{k === "portrait" ? t.portraitPitch : k === "year2027" ? t.yearPitch : t.mapPitch}</p>
              <p className="price">{text.prices[k]}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
