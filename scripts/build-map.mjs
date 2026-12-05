// Builds data/europe.json: simplified country outlines for the Europe map.
// Source: Natural Earth via the world-atlas package (public domain).
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { presimplify, simplify } from "topojson-simplify";

const BOX = { west: -25, east: 45, south: 33.5, north: 72 };
const PAD = 6;
const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-50m.json", import.meta.url), "utf8"));
const simple = simplify(presimplify(topo), 0.012);
const countries = feature(simple, simple.objects.countries).features;

const round = (n) => Math.round(n * 100) / 100;
// Sutherland-Hodgman clipping against the padded box, so far-away land does not bloat or distort the file.
const EDGES = [
  [(p) => p[0] >= BOX.west - PAD, (a, b) => cut(a, b, 0, BOX.west - PAD)],
  [(p) => p[0] <= BOX.east + PAD, (a, b) => cut(a, b, 0, BOX.east + PAD)],
  [(p) => p[1] >= BOX.south - PAD, (a, b) => cut(a, b, 1, BOX.south - PAD)],
  [(p) => p[1] <= BOX.north + PAD, (a, b) => cut(a, b, 1, BOX.north + PAD)],
];
function cut(a, b, axis, value) {
  const t = (value - a[axis]) / (b[axis] - a[axis]);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}
function clip(ring) {
  let pts = ring;
  for (const [inside, intersect] of EDGES) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i], prev = pts[(i + pts.length - 1) % pts.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(intersect(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(intersect(prev, cur));
    }
    pts = out;
    if (pts.length < 3) return [];
  }
  return pts;
}
const shapes = [];
for (const f of countries) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = [];
  for (const poly of polys) {
    let outer = poly[0];
    // Rings that cross the antimeridian jump from +180 to -180: unwrap them so they stay continuous.
    if (outer.some((pt, i) => i > 0 && Math.abs(pt[0] - outer[i - 1][0]) > 180)) {
      outer = outer.map(([lon, lat]) => [lon < 0 ? lon + 360 : lon, lat]);
    }
    const touches = outer.some(([lon, lat]) =>
      lon >= BOX.west - PAD && lon <= BOX.east + PAD && lat >= BOX.south - PAD && lat <= BOX.north + PAD);
    if (!touches || outer.length < 4) continue;
    const ring = clip(outer).map(([lon, lat]) => [round(lon), round(lat)])
      .filter((p, i, arr) => i === 0 || p[0] !== arr[i - 1][0] || p[1] !== arr[i - 1][1]);
    if (ring.length >= 4) rings.push(ring);
  }
  if (rings.length) shapes.push({ id: f.id, name: f.properties.name, rings });
}
writeFileSync(new URL("../data/europe.json", import.meta.url), JSON.stringify({ box: BOX, countries: shapes }));
console.log(`wrote ${shapes.length} countries, ${shapes.reduce((n, s) => n + s.rings.reduce((m, r) => m + r.length, 0), 0)} points`);
