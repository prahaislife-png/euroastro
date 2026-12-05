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
const shapes = [];
for (const f of countries) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = [];
  for (const poly of polys) {
    const outer = poly[0];
    const touches = outer.some(([lon, lat]) =>
      lon >= BOX.west - PAD && lon <= BOX.east + PAD && lat >= BOX.south - PAD && lat <= BOX.north + PAD);
    if (!touches || outer.length < 4) continue;
    // Clamp far-away vertices so huge countries do not bloat the file.
    const ring = outer.map(([lon, lat]) => [
      round(Math.max(BOX.west - PAD, Math.min(BOX.east + PAD, lon))),
      round(Math.max(BOX.south - PAD, Math.min(BOX.north + PAD, lat))),
    ]).filter((p, i, arr) => i === 0 || p[0] !== arr[i - 1][0] || p[1] !== arr[i - 1][1]);
    if (ring.length >= 4) rings.push(ring);
  }
  if (rings.length) shapes.push({ id: f.id, name: f.properties.name, rings });
}
writeFileSync(new URL("../data/europe.json", import.meta.url), JSON.stringify({ box: BOX, countries: shapes }));
console.log(`wrote ${shapes.length} countries, ${shapes.reduce((n, s) => n + s.rings.reduce((m, r) => m + r.length, 0), 0)} points`);
