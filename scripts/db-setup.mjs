// Runs on every Vercel build: applies pending migrations and loads the
// birthplace table if it is empty. Skips quietly when no database is configured.
import { spawnSync } from "node:child_process";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.log("db-setup: no DATABASE_URL, skipping");
  process.exit(0);
}
const env = { ...process.env, DATABASE_URL: url };
const run = (script) => {
  const r = spawnSync(process.execPath, [new URL(script, import.meta.url).pathname], { stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run("./migrate.mjs");
const client = new pg.Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: true } });
await client.connect();
const { rows } = await client.query("SELECT count(*)::int AS n FROM places");
await client.end();
if (rows[0].n === 0) run("./import-places.mjs");
else console.log(`db-setup: places already loaded (${rows[0].n})`);
