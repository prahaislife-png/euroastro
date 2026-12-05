"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData, CityReading } from "@/lib/free-types";
import { loadStoredBirth } from "./BirthFields";

type Text = { t: { personalTitle: string; personalEmpty: string; personalNone: string; personalNeedsTime: string; cta: string; ctaText: string }; km: string; form: Messages["form"]; mapPath: string };

/** Personal reading on a city page, shown when birth details are stored on this device. */
export function CityPersonal({ slug, locale, text }: { slug: string; locale: string; text: Text }) {
  const [state, setState] = useState<"loading" | "empty" | "ready" | "error">("loading");
  const [reading, setReading] = useState<CityReading | null>(null);
  const [birth, setBirth] = useState<BirthData | null>(null);

  useEffect(() => {
    const stored = loadStoredBirth();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- device-local data is only available after mount
    if (!stored) { setState("empty"); return; }
    setBirth(stored);
    let live = true;
    fetch("/api/free", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "city", city: slug, locale, a: stored }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad"))))
      .then((d: CityReading) => { if (live) { setReading(d); setState("ready"); } })
      .catch(() => { if (live) setState("error"); });
    return () => { live = false; };
  }, [slug, locale]);

  return (
    <div className="panel" aria-live="polite">
      <h2>{text.t.personalTitle}</h2>
      {state === "loading" ? <div className="spinner" role="status" aria-label={text.form.loading} /> : null}
      {state === "empty" || state === "error" ? (
        <>
          <p>{state === "error" ? text.form.errors.server : text.t.personalEmpty}</p>
          <Link className="btn" href={text.mapPath} prefetch={false}>{text.form.submitMap}</Link>
        </>
      ) : null}
      {state === "ready" && reading ? (
        !reading.timeKnown ? (
          <>
            <p>{text.t.personalNeedsTime}</p>
            <Link className="btn" href={text.mapPath} prefetch={false}>{text.form.change}</Link>
          </>
        ) : reading.hits.length === 0 ? (
          <p>{text.t.personalNone}</p>
        ) : (
          <>
            {birth && birth.name !== "You" ? <p className="kicker">{birth.name}</p> : null}
            {reading.hits.map((h) => (
              <div key={h.key} style={{ borderTop: "1px solid var(--rule)", padding: "12px 0" }}>
                <h3 style={{ marginBottom: 4 }}>
                  <span className={`orb ${h.id}`} style={{ fontSize: 18, marginRight: 8 }} aria-hidden="true" />{h.planet}: {h.angle.toLowerCase()}
                  <span className="muted small" style={{ fontFamily: "var(--sans)", fontWeight: 400 }}> {"·"} {text.km.replace("{km}", String(h.km))}</span>
                </h3>
                <p style={{ margin: 0 }}>{h.text} {h.frame}</p>
              </div>
            ))}
            <div className="notice" style={{ marginTop: 12 }}>
              <p style={{ margin: "0 0 8px" }}>{text.t.ctaText}</p>
              <Link className="btn" href={`${text.mapPath}#order`} prefetch={false}>{text.t.cta}</Link>
            </div>
          </>
        )
      ) : null}
    </div>
  );
}
