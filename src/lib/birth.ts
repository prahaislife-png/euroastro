import { isValidTimeZone } from "./time";

/** One person's birth details as stored on an order. */
export type BirthInput = {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM local time, or null when unknown. */
  time: string | null;
  place: string;
  lat: number;
  lon: number;
  /** IANA time zone of the birthplace. */
  tz: string;
};

export type OrderBirth = { a: BirthInput; b?: BirthInput };

function str(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/\s+/g, " ");
  return s.length > 0 && s.length <= max ? s : null;
}

/** Validates untrusted form input. Returns null when anything is off. */
export function parseBirth(raw: unknown): BirthInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 80);
  const place = str(r.place, 160);
  const date = str(r.date, 10);
  const tz = str(r.tz, 64);
  if (!name || !place || !date || !tz) return null;

  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) return null;
  if (y < 1900 || probe.getTime() > Date.now()) return null;

  let time: string | null = null;
  if (r.time !== null && r.time !== undefined && r.time !== "") {
    const t = str(r.time, 5);
    const tm = t && /^(\d{2}):(\d{2})$/.exec(t);
    if (!tm || Number(tm[1]) > 23 || Number(tm[2]) > 59) return null;
    time = t;
  }

  const lat = Number(r.lat);
  const lon = Number(r.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  if (!isValidTimeZone(tz)) return null;

  return { name, date, time, place, lat, lon, tz };
}
