// Builds data/cities.json: 194 European cities for map scoring and city pages.
// Source: GeoNames cities15000 (CC BY 4.0). Usage: node scripts/build-cities.mjs <cities15000.txt>
import { readFileSync, writeFileSync } from "node:fs";

const COUNTRIES = new Set((
  "AL AD AT BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO SM RS SK SI ES SE CH UA GB TR"
).split(" "));
const BOX = { west: -25, east: 45, south: 33.5, north: 72 };
const TOTAL = 194;
const PER_COUNTRY = 8;
const BIG = { DE: 13, FR: 12, IT: 13, ES: 13, GB: 13, PL: 9, NL: 7 };
// Ukraine: only cities that can reasonably be visited.
const ONLY = { UA: new Set(["Kyiv", "Lviv", "Odesa", "Kharkiv", "Dnipro"]) };
const SKIP = new Set(["Marne La Vallée", "Amadora", "Novi Beograd", "Espoo", "Vantaa", "Zenica", "Charleroi", "Bergen|NL", "Rhodes|FR", "Bath|NL", "Valencia|IT", "Split|NL"]);
const RENAME = {
  "Köln": "Cologne", "Sevilla": "Seville", "Brugge": "Bruges", "Gent": "Ghent", "Luzern": "Lucerne", "Århus": "Aarhus",
  "Hannover": "Hanover", "Nürnberg": "Nuremberg", "Zürich": "Zurich", "Thessaloníki": "Thessaloniki", "Reykjavík": "Reykjavik",
  "Antwerpen": "Antwerp", "Genève": "Geneva", "Frankfurt am Main": "Frankfurt", "Palma": "Palma de Mallorca",
  "Kraków": "Krakow", "Heraklion": "Heraklion", "Sarajevo": "Sarajevo", "Braşov": "Brașov", "Constanţa": "Constanța",
  "Timişoara": "Timișoara", "Iaşi": "Iași", "Galaţi": "Galați",
};
// Well-loved places that would not make the list on population alone.
const MUST = new Set([
  "Porto", "Florence", "Venice", "Nice", "Seville", "Split", "Dubrovnik", "Bergen", "Salzburg", "Brugge", "Funchal",
  "Palma", "Valletta", "Reykjavik", "Tromsø", "Rovaniemi", "Innsbruck", "Luzern", "Galway", "Cork", "Edinburgh", "Bath",
  "Bordeaux", "Lyon", "Marseille", "Toulouse", "Strasbourg", "Granada", "Málaga", "Bilbao", "Valencia", "San Sebastián",
  "Bologna", "Naples", "Palermo", "Verona", "Thessaloníki", "Heraklion", "Rhodes", "Kraków", "Gdańsk", "Wrocław", "Tartu",
  "Kaunas", "Ljubljana", "Graz", "Geneva", "Basel", "Lausanne", "Antwerpen", "Gent", "Rotterdam", "Utrecht", "Aarhus",
  "Gothenburg", "Malmö", "Turku", "Tampere", "Trondheim", "Stavanger", "Brighton", "Bristol", "Glasgow", "Cardiff",
  "Belfast", "Heidelberg", "Dresden", "Leipzig", "Freiburg", "Nürnberg", "Cluj-Napoca", "Plovdiv", "Varna", "Lviv",
  "Odesa", "Kotor", "Ohrid", "Mostar", "Zadar", "Pula", "Brno", "Košice", "Debrecen", "Limassol", "Faro", "Coimbra",
  "Santiago de Compostela", "Cádiz", "Alicante", "Ibiza", "Cagliari", "Trieste", "Bari", "Catania", "Chania", "Corfu",
]);
const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ø/g, "o").replace(/ß/g, "ss")
  .replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const rows = [];
for (const line of readFileSync(process.argv[2], "utf8").split("\n")) {
  if (!line) continue;
  const f = line.split("\t");
  const [id, name, ascii, , lat, lon] = f;
  const code = f[7], country = f[8], population = Number(f[14] || 0), tz = f[17];
  if (!COUNTRIES.has(country)) continue;
  const la = Number(lat), lo = Number(lon);
  if (lo < BOX.west || lo > BOX.east || la < BOX.south || la > BOX.north) continue;
  if (country === "TR" && name !== "Istanbul") continue;
  if (code === "PPLX" || /\d/.test(name) || SKIP.has(name) || SKIP.has(`${name}|${country}`)) continue; // districts
  if (ONLY[country] && !ONLY[country].has(name)) continue;
  rows.push({ id: Number(id), name, ascii, country, lat: la, lon: lo, population, tz, capital: code === "PPLC" });
}
rows.sort((a, b) => b.population - a.population);

const picked = new Map();
const perCountry = {};
const take = (r) => {
  if (picked.has(r.id)) return;
  picked.set(r.id, r);
  perCountry[r.country] = (perCountry[r.country] ?? 0) + 1;
};
rows.filter((r) => r.capital).forEach(take);
rows.filter((r) => MUST.has(r.name)).forEach((r) => {
  // Several places can share a name: keep only the largest.
  if (![...picked.values()].some((p) => p.name === r.name)) take(r);
});
for (const r of rows) {
  if (picked.size >= TOTAL) break;
  if ((perCountry[r.country] ?? 0) >= (BIG[r.country] ?? PER_COUNTRY)) continue;
  take(r);
}
const slugs = new Set();
const cities = [...picked.values()].slice(0, TOTAL).sort((a, b) => slugify(a.ascii).localeCompare(slugify(b.ascii))).map((r) => {
  let slug = slugify(RENAME[r.name] ?? r.ascii);
  if (slugs.has(slug)) slug = `${slug}-${r.country.toLowerCase()}`;
  slugs.add(slug);
  return {
    slug, name: RENAME[r.name] ?? r.name, country: r.country, lat: Math.round(r.lat * 1e4) / 1e4, lon: Math.round(r.lon * 1e4) / 1e4,
    population: r.population, tz: r.tz, capital: r.capital,
  };
});
writeFileSync(new URL("../data/cities.json", import.meta.url), JSON.stringify(cities, null, 0).replace(/\},\{/g, "},\n{") + "\n");
console.log(`wrote ${cities.length} cities, ${Object.keys(perCountry).length} countries`);
