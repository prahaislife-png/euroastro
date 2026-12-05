// Compares the engine with Swiss Ephemeris for 20 births (test/ref.json).
// Tolerance: 0.01 degrees for every planet, the Ascendant, the Midheaven and all Placidus cusps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLANETS, angles, diff180, houses, meanNode, position } from "../src/lib/engine/core";

type Ref = {
  place: string; lat: number; lon: number; utc: string;
  planets: Record<string, { lon: number; lat: number; ra: number; dec: number; speed: number }>;
  meanNode: number; cusps: number[]; asc: number; mc: number;
};
const refs: Ref[] = JSON.parse(readFileSync(new URL("./ref.json", import.meta.url), "utf8"));
const TOL = 0.01;
let worst = 0;
const close = (got: number, want: number, label: string) => {
  const d = Math.abs(diff180(got, want));
  worst = Math.max(worst, d);
  assert.ok(d <= TOL, `${label}: got ${got.toFixed(5)}, want ${want.toFixed(5)}, off by ${d.toFixed(5)}`);
};

test("20 reference births are present", () => assert.equal(refs.length, 20));

for (const ref of refs) {
  test(`${ref.place} ${ref.utc}`, () => {
    const date = new Date(ref.utc);
    for (const p of PLANETS) {
      const pos = position(p, date);
      close(pos.lon, ref.planets[p].lon, `${p} longitude`);
      close(pos.ra, ref.planets[p].ra, `${p} right ascension`);
      assert.ok(Math.abs(pos.dec - ref.planets[p].dec) <= TOL, `${p} declination`);
    }
    close(meanNode(date), ref.meanNode, "mean node");
    const a = angles(date, ref.lat, ref.lon);
    close(a.asc, ref.asc, "Ascendant");
    close(a.mc, ref.mc, "Midheaven");
    const h = houses(a, ref.lat);
    assert.equal(h.system, "placidus");
    h.cusps.forEach((c, i) => close(c, ref.cusps[i], `cusp ${i + 1}`));
  });
}

test("worst deviation is reported", () => {
  console.log(`worst deviation from Swiss Ephemeris: ${worst.toFixed(5)} degrees`);
});
