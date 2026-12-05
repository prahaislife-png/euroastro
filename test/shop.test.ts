// Prices, the add-on rule, input validation and time-zone handling.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS, ADDON_PRICE_CENTS, addonOptions, buildItems, itemsReports, itemsTotal } from "../src/lib/products";
import { parseBirth } from "../src/lib/birth";
import { zonedToUtc } from "../src/lib/time";
import { birthUtc, buildChart } from "../src/lib/engine/chart";
import { yearTransits, yearLunations } from "../src/lib/engine/transits";

test("prices match the price list (euro cents, VAT included)", () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(PRODUCTS).map(([k, v]) => [k, v.priceCents])),
    { year2027: 1400, map: 1400, portrait: 900, couple: 1900, bundle: 2900 },
  );
  assert.equal(ADDON_PRICE_CENTS, 900);
});

test("add-on: one more single-person report for 9 euros, never a duplicate", () => {
  assert.deepEqual(addonOptions("year2027"), ["map", "portrait"]);
  assert.deepEqual(addonOptions("bundle"), []);
  const items = buildItems("year2027", "map");
  assert.equal(itemsTotal(items), 2300);
  assert.deepEqual(itemsReports(items), ["year2027", "map"]);
  assert.throws(() => buildItems("year2027", "year2027"));
  assert.throws(() => buildItems("bundle", "map"));
  assert.deepEqual(itemsReports(buildItems("bundle", null)), ["map", "year2027", "portrait"]);
});

test("birth input validation", () => {
  const ok = { name: " Anna ", date: "1990-07-15", time: "14:30", place: "Prague", lat: 50.08, lon: 14.42, tz: "Europe/Prague" };
  assert.equal(parseBirth(ok)?.name, "Anna");
  assert.equal(parseBirth({ ...ok, time: "" })?.time, null);
  assert.equal(parseBirth({ ...ok, date: "1990-02-31" }), null);
  assert.equal(parseBirth({ ...ok, date: "2999-01-01" }), null);
  assert.equal(parseBirth({ ...ok, time: "25:00" }), null);
  assert.equal(parseBirth({ ...ok, lat: 95 }), null);
  assert.equal(parseBirth({ ...ok, tz: "Mars/Olympus" }), null);
  assert.equal(parseBirth({ ...ok, name: "<script>".repeat(20) }), null);
});

test("local birth time is converted to UTC with historical daylight-saving rules", () => {
  assert.equal(zonedToUtc(1990, 7, 15, 14, 30, "Europe/Prague").toISOString(), "1990-07-15T12:30:00.000Z");
  assert.equal(zonedToUtc(1990, 1, 15, 14, 30, "Europe/Prague").toISOString(), "1990-01-15T13:30:00.000Z");
  assert.equal(zonedToUtc(1975, 7, 1, 12, 0, "Europe/Rome").toISOString(), "1975-07-01T10:00:00.000Z");
  assert.equal(birthUtc({ date: "1988-03-02", time: null, tz: "Europe/Lisbon" }).toISOString(), "1988-03-02T12:00:00.000Z");
});

test("2027 sky: known events are found", () => {
  const chart = buildChart({ name: "T", date: "1990-07-15", time: "14:30", place: "Prague", lat: 50.0755, lon: 14.4378, tz: "Europe/Prague" });
  const lunations = yearLunations(chart);
  assert.ok(lunations.length >= 24 && lunations.length <= 26);
  const eclipses = lunations.filter((l) => l.eclipse).map((l) => l.date.toISOString().slice(0, 10));
  assert.ok(eclipses.includes("2027-02-06"), "annular solar eclipse of 6 February 2027");
  assert.ok(eclipses.includes("2027-08-02"), "total solar eclipse of 2 August 2027");
  for (const t of yearTransits(chart)) {
    for (const d of t.exact) assert.equal(d.getUTCFullYear(), 2027);
    assert.ok(t.windows.length > 0);
  }
});

test("without a birth time: no angles, no houses, no Moon transits", () => {
  const chart = buildChart({ name: "T", date: "1988-03-02", time: null, place: "Lisbon", lat: 38.72, lon: -9.14, tz: "Europe/Lisbon" });
  assert.equal(chart.angles, null);
  assert.equal(chart.houses, null);
  assert.ok(yearTransits(chart).every((t) => t.natal !== "moon" && t.natal !== "asc" && t.natal !== "mc"));
});
