// Loads data/places.tsv.gz into the places table. Usage: npm run db:places
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const rows = gunzipSync(readFileSync(new URL("../data/places.tsv.gz", import.meta.url)))
  .toString("utf8").split("\n").filter(Boolean).map((l) => l.split("\t"));
const client = new pg.Client({
  connectionString: url,
  ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: true },
});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("TRUNCATE places");
  const size = 1000;
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const values = [];
    const params = [];
    chunk.forEach((r, j) => {
      const b = j * 10;
      values.push(`($${b + 1},$${b + 2},$${b + 3},$${b + 4},$${b + 5},$${b + 6},$${b + 7},$${b + 8},$${b + 9},$${b + 10})`);
      params.push(Number(r[0]), r[1], r[2], r[3], r[4] || null, Number(r[5]), Number(r[6]), Number(r[7]), r[8], r[9]);
    });
    await client.query(
      `INSERT INTO places (geoname_id,name,ascii_name,country,admin1,lat,lon,population,tz,search) VALUES ${values.join(",")}`,
      params,
    );
  }
  await client.query("COMMIT");
  console.log(`imported ${rows.length} places`);
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  await client.end();
}
