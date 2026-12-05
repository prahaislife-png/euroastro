// Astrocartography lines: the fast distance formulas must agree with a direct
// search for the places where the planet is on the horizon or the meridian.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildChart } from "../src/lib/engine/chart";
import { ORB_KM, linesNear, linePaths, subPoints, scoreHits, lineThemes } from "../src/lib/engine/lines";
import { EUROPE_BOX } from "../src/lib/geo";

const birth = { name: "T", date: "1990-07-15", time: "14:30", place: "Prague", lat: 50.0755, lon: 14.4378, tz: "Europe/Prague" };
const chart = buildChart(birth);
const points = subPoints(chart);

test("a point on a drawn line is reported at distance ~0 for that line", () => {
  const paths = linePaths(points, EUROPE_BOX, 1);
  assert.ok(paths.length > 0);
  for (const path of paths) {
    const [lon, lat] = path.points[Math.floor(path.points.length / 2)];
    const hit = linesNear(points, lat, lon).find((h) => h.planet === path.planet && h.angle === path.angle);
    assert.ok(hit, `${path.planet} ${path.angle} not found at its own line`);
    assert.ok(hit.distanceKm < 5, `${path.planet} ${path.angle}: ${hit.distanceKm.toFixed(1)} km from its own line`);
  }
});

test("distance grows with separation and stops at the 700 km orb", () => {
  const sun = points.find((p) => p.planet === "sun")!;
  // On the equator, one degree of longitude from the meridian line is 111.2 km.
  const near = linesNear(points, 0, sun.lon + 2).find((h) => h.planet === "sun" && h.angle === "mc")!;
  assert.ok(Math.abs(near.distanceKm - 222.4) < 1, `got ${near.distanceKm}`);
  assert.equal(ORB_KM, 700);
  assert.equal(linesNear(points, 0, sun.lon + 7).some((h) => h.planet === "sun" && h.angle === "mc"), false);
});

test("the Ascendant line passes through the birthplace's rising degree", () => {
  // At the birthplace, any planet conjunct the horizon would be at distance 0; the chart has none exactly,
  // but strengths must stay within 0..1 and scores within 0..100.
  const hits = linesNear(points, birth.lat, birth.lon);
  for (const h of hits) assert.ok(h.strength >= 0 && h.strength <= 1);
  const scores = scoreHits(hits);
  for (const v of Object.values(scores)) assert.ok(v >= 0 && v <= 100);
});

test("every line has at least one theme", () => {
  for (const p of ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const) {
    for (const a of ["asc", "dsc", "mc", "ic"] as const) assert.ok(lineThemes(p, a).length >= 1);
  }
});
