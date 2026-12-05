"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { BirthData } from "@/lib/free-types";

export type BirthDraft = {
  name: string;
  day: string;
  month: string;
  year: string;
  time: string;
  timeUnknown: boolean;
  place: string;
  lat: number | null;
  lon: number | null;
  tz: string;
  manual: boolean;
  latText: string;
  lonText: string;
};

export const emptyDraft: BirthDraft = {
  name: "", day: "", month: "", year: "", time: "", timeUnknown: false, place: "", lat: null, lon: null, tz: "",
  manual: false, latText: "", lonText: "",
};

export function draftFromBirth(b: BirthData): BirthDraft {
  const [y, mo, d] = b.date.split("-");
  return {
    ...emptyDraft, name: b.name === "You" || b.name === "Partner" ? "" : b.name, day: String(Number(d)), month: String(Number(mo)), year: y,
    time: b.time ?? "", timeUnknown: false, place: b.place, lat: b.lat, lon: b.lon, tz: b.tz,
  };
}

type FormErrors = Partial<Record<"name" | "date" | "time" | "place", string>>;

/** Turns the draft into birth data, or returns the field errors. */
export function validateDraft(
  d: BirthDraft,
  f: Messages["form"],
  opts: { needName: boolean; needTime: boolean },
): { birth: BirthData | null; errors: FormErrors } {
  const errors: FormErrors = {};
  const name = d.name.trim();
  if (opts.needName && !name) errors.name = f.errors.name;
  const y = Number(d.year), mo = Number(d.month), day = Number(d.day);
  const probe = new Date(Date.UTC(y, mo - 1, day));
  const dateOk = Number.isInteger(y) && y >= 1900 && mo >= 1 && mo <= 12 && day >= 1 && day <= 31
    && probe.getUTCMonth() === mo - 1 && probe.getUTCDate() === day && probe.getTime() <= Date.now();
  if (!dateOk) errors.date = f.errors.date;
  let time: string | null = null;
  if (!d.timeUnknown && d.time) {
    if (/^\d{2}:\d{2}$/.test(d.time)) time = d.time;
    else errors.time = f.errors.time;
  }
  if (opts.needTime && !time && !errors.time) errors.time = f.errors.timeRequired;
  let lat = d.lat, lon = d.lon, place = d.place.trim();
  const tz = d.tz;
  if (d.manual) {
    lat = Number(d.latText.replace(",", "."));
    lon = Number(d.lonText.replace(",", "."));
    if (!d.latText || !d.lonText || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !tz) {
      errors.place = f.errors.coords;
    }
    place = place || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
  } else if (lat === null || lon === null || !tz || !place) {
    errors.place = f.errors.place;
  }
  if (Object.keys(errors).length) return { birth: null, errors };
  return {
    birth: {
      name: name || "You", date: `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      time, place, lat: lat as number, lon: lon as number, tz,
    },
    errors,
  };
}

type Suggestion = { id: number; name: string; country: string; admin1: string | null; lat: number; lon: number; tz: string };

const TIME_ZONES = [
  "Europe/London", "Europe/Lisbon", "Europe/Dublin", "Europe/Madrid", "Europe/Paris", "Europe/Brussels", "Europe/Amsterdam",
  "Europe/Berlin", "Europe/Zurich", "Europe/Rome", "Europe/Vienna", "Europe/Prague", "Europe/Warsaw", "Europe/Budapest",
  "Europe/Stockholm", "Europe/Oslo", "Europe/Copenhagen", "Europe/Helsinki", "Europe/Athens", "Europe/Bucharest",
  "Europe/Sofia", "Europe/Kyiv", "Europe/Istanbul", "Europe/Moscow", "Atlantic/Reykjavik", "America/New_York",
  "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Sao_Paulo", "Asia/Dubai", "Asia/Kolkata",
  "Asia/Shanghai", "Asia/Tokyo", "Australia/Sydney", "Africa/Johannesburg", "UTC",
];

export function BirthFields({
  value, onChange, errors, f, monthNames, showName, timeRequired, legend, unlock,
}: {
  value: BirthDraft;
  onChange: (next: BirthDraft) => void;
  errors: FormErrors;
  f: Messages["form"];
  monthNames: string[];
  showName: boolean;
  timeRequired?: boolean;
  legend?: string;
  unlock?: Messages["unlock"];
}) {
  const id = useId();
  const set = (patch: Partial<BirthDraft>) => onChange({ ...value, ...patch });
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [searched, setSearched] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); controller.current?.abort(); }, []);

  const search = (q: string) => {
    if (timer.current) clearTimeout(timer.current);
    controller.current?.abort();
    if (q.trim().length < 2) { setSuggestions([]); setOpen(false); setSearched(false); return; }
    timer.current = setTimeout(async () => {
      const ac = new AbortController();
      controller.current = ac;
      try {
        const res = await fetch(`/api/places?q=${encodeURIComponent(q.trim())}`, { signal: ac.signal });
        const data = (await res.json()) as { places: Suggestion[] };
        setSuggestions(data.places); setOpen(true); setActive(-1); setSearched(true);
      } catch { /* aborted or offline: keep the previous list */ }
    }, 180);
  };
  const choose = (s: Suggestion) => {
    const label = [s.name, s.admin1 && s.admin1 !== s.name ? s.admin1 : null, s.country].filter(Boolean).join(", ");
    set({ place: label, lat: s.lat, lon: s.lon, tz: s.tz });
    setOpen(false); setSuggestions([]);
  };

  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="form">
      {legend ? <legend style={{ fontFamily: "var(--serif)", fontSize: "1.5rem", fontWeight: 460, padding: 0, marginBottom: 14 }}>{legend}</legend> : null}
      {showName ? (
        <div className="field">
          <label htmlFor={`${id}-name`}>{f.name}</label>
          <input id={`${id}-name`} className="input" autoComplete="given-name" maxLength={80} value={value.name}
            onChange={(e) => set({ name: e.target.value })} aria-invalid={!!errors.name} />
          {errors.name ? <p className="error">{errors.name}</p> : null}
        </div>
      ) : null}

      <div className="field" role="group" aria-labelledby={`${id}-date`}>
        <span className="label" id={`${id}-date`}>{f.date}</span>
        <div style={{ display: "grid", gridTemplateColumns: "0.8fr 1.6fr 1fr", gap: 8 }}>
          <input className="input" inputMode="numeric" placeholder="DD" aria-label="Day" maxLength={2} value={value.day}
            onChange={(e) => set({ day: e.target.value.replace(/\D/g, "") })} autoComplete="bday-day" aria-invalid={!!errors.date} />
          <select className="input" aria-label="Month" value={value.month} onChange={(e) => set({ month: e.target.value })} autoComplete="bday-month">
            <option value="">{"–"}</option>
            {monthNames.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
          </select>
          <input className="input" inputMode="numeric" placeholder="YYYY" aria-label="Year" maxLength={4} value={value.year}
            onChange={(e) => set({ year: e.target.value.replace(/\D/g, "") })} autoComplete="bday-year" aria-invalid={!!errors.date} />
        </div>
        {errors.date ? <p className="error">{errors.date}</p> : unlock ? <p className="unlock"><span className="orb sun" aria-hidden="true" />{unlock.date}</p> : null}
      </div>

      {value.manual ? (
        <div className="field">
          <span className="label">{f.place}</span>
          <div className="field-row">
            <div>
              <input className="input" inputMode="decimal" aria-label={f.lat} placeholder={f.lat} value={value.latText} onChange={(e) => set({ latText: e.target.value })} />
              <p className="help">{f.latHelp}</p>
            </div>
            <div>
              <input className="input" inputMode="decimal" aria-label={f.lon} placeholder={f.lon} value={value.lonText} onChange={(e) => set({ lonText: e.target.value })} />
              <p className="help">{f.lonHelp}</p>
            </div>
          </div>
          <select className="input" style={{ marginTop: 8 }} aria-label={f.tz} value={value.tz} onChange={(e) => set({ tz: e.target.value })}>
            <option value="">{f.tz}</option>
            {TIME_ZONES.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
          </select>
          {errors.place ? <p className="error">{errors.place}</p> : null}
          <p className="help"><button type="button" className="linkbtn" onClick={() => set({ manual: false, tz: "", lat: null, lon: null })}>{f.manualBack}</button></p>
        </div>
      ) : (
        <div className="field">
          <label htmlFor={`${id}-place`}>{f.place}</label>
          <div className="combo">
            <input id={`${id}-place`} className="input" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
              autoComplete="off" placeholder={f.placePlaceholder} value={value.place} aria-invalid={!!errors.place}
              onChange={(e) => { set({ place: e.target.value, lat: null, lon: null, tz: "" }); search(e.target.value); }}
              onKeyDown={(e) => {
                if (!open || !suggestions.length) return;
                if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, suggestions.length - 1)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
                else if (e.key === "Enter" && active >= 0) { e.preventDefault(); choose(suggestions[active]); }
                else if (e.key === "Escape") setOpen(false);
              }}
              onBlur={() => setTimeout(() => setOpen(false), 150)} />
            {open && suggestions.length > 0 ? (
              <ul className="combo-list" id={`${id}-list`} role="listbox">
                {suggestions.map((s, i) => (
                  <li key={s.id} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); choose(s); }}>
                    {s.name} <small>{[s.admin1 && s.admin1 !== s.name ? s.admin1 : null, s.country].filter(Boolean).join(", ")}</small>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {searched && !suggestions.length && value.lat === null && value.place.trim().length >= 2 ? <p className="help">{f.placeNone}</p> : null}
          {errors.place ? <p className="error">{errors.place}</p> : unlock ? <p className="unlock"><span className="orb moon" aria-hidden="true" />{unlock.place}</p> : null}
          <p className="help"><button type="button" className="linkbtn" onClick={() => set({ manual: true, lat: null, lon: null, tz: "" })}>{f.manual}</button></p>
        </div>
      )}

      <div className="field">
        <label htmlFor={`${id}-time`}>{timeRequired ? f.time : f.timeOptional}</label>
        <input id={`${id}-time`} className="input" type="time" value={value.timeUnknown ? "" : value.time} disabled={value.timeUnknown}
          onChange={(e) => set({ time: e.target.value })} aria-invalid={!!errors.time} />
        {errors.time ? <p className="error">{errors.time}</p> : unlock ? <p className="unlock"><span className="orb asc" aria-hidden="true" />{unlock.time}</p> : <p className="help">{f.timeHelp}</p>}
        {!timeRequired ? (
          <label className="check">
            <input type="checkbox" checked={value.timeUnknown} onChange={(e) => set({ timeUnknown: e.target.checked })} />
            <span>{f.timeUnknown}</span>
          </label>
        ) : null}
      </div>
    </fieldset>
  );
}

const KEY = "euroastro.birth.v1";
/** The last entered birth details, kept on this device only. */
export function loadStoredBirth(): BirthData | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const b = JSON.parse(raw) as BirthData;
    return typeof b?.date === "string" && typeof b.lat === "number" && typeof b.tz === "string" ? b : null;
  } catch {
    return null;
  }
}
export function storeBirth(b: BirthData): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* private mode */ }
}
