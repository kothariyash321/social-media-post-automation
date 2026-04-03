/**
 * Applies supabase/schema.sql using direct Postgres (DATABASE_URL).
 * Get URI from Supabase → Project Settings → Database → Connection string → URI.
 * Add to .env.local: DATABASE_URL=postgresql://postgres.[ref]:[PASSWORD]@...
 */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnvLocal() {
  const raw = readFileSync(join(root, ".env.local"), "utf8");
  const env = {};
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnvLocal();
const url = env.DATABASE_URL;

if (!url) {
  console.error(
    "Missing DATABASE_URL in .env.local.\n" +
      "Supabase Dashboard → Project Settings → Database → Connection string → copy the URI (includes password).\n" +
      "Paste as: DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db....supabase.co:5432/postgres"
  );
  process.exit(1);
}

const sql = readFileSync(join(root, "supabase/schema.sql"), "utf8");

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
await client.query(sql);
await client.end();
console.log("Schema applied successfully.");
