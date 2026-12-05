// Local wall-clock time in an IANA zone -> UTC, using the runtime's tz database.

function offsetMs(utc: number, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utc));
  const n = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  // Intl drops milliseconds; utc is always a whole second here.
  return asUtc - utc;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** UTC instant for a civil date and time in the given zone. */
export function zonedToUtc(
  year: number, month: number, day: number, hour: number, minute: number, tz: string,
): Date {
  const wall = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utc = wall - offsetMs(wall, tz);
  // Second pass settles the result around daylight-saving changes.
  utc = wall - offsetMs(utc, tz);
  return new Date(utc);
}

/** Offset from UTC in hours at that local time, e.g. 2 for Berlin in summer. */
export function utcOffsetHours(
  year: number, month: number, day: number, hour: number, minute: number, tz: string,
): number {
  const utc = zonedToUtc(year, month, day, hour, minute, tz).getTime();
  return offsetMs(utc, tz) / 3_600_000;
}
