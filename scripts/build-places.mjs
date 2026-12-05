// Builds data/places.tsv.gz from GeoNames dumps (CC BY 4.0, https://www.geonames.org).
// Usage: node scripts/build-places.mjs <cities15000.txt> <admin1CodesASCII.txt>
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { normalizePlace } from "./normalize-place.mjs";

const [citiesPath, admin1Path] = process.argv.slice(2);
if (!citiesPath || !admin1Path) {
  console.error("usage: node scripts/build-places.mjs <cities15000.txt> <admin1CodesASCII.txt>");
  process.exit(1);
}
const admin1 = new Map();
for (const line of readFileSync(admin1Path, "utf8").split("\n")) {
  const [code, name] = line.split("\t");
  if (code) admin1.set(code, name);
}
const latin = /^[\p{Script=Latin}\s'’.\-]+$/u;
const out = [];
for (const line of readFileSync(citiesPath, "utf8").split("\n")) {
  if (!line) continue;
  const f = line.split("\t");
  const [id, name, ascii, alternates, lat, lon] = f;
  const country = f[8], a1 = f[10], population = f[14], tz = f[17];
  if (!tz || !country) continue;
  const keys = new Set([normalizePlace(name), normalizePlace(ascii)]);
  for (const alt of alternates.split(",")) {
    if (keys.size >= 60) break;
    if (alt.length < 3 || !latin.test(alt) || alt === alt.toUpperCase()) continue;
    const n = normalizePlace(alt);
    if (n.length >= 3) keys.add(n);
  }
  keys.delete("");
  out.push(
    [id, name, ascii, country, admin1.get(`${country}.${a1}`) ?? "", lat, lon, population || "0", tz,
      "|" + [...keys].join("|") + "|"].join("\t"),
  );
}
writeFileSync(new URL("../data/places.tsv.gz", import.meta.url), gzipSync(out.join("\n") + "\n", { level: 9 }));
console.log(`wrote ${out.length} places`);
