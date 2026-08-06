import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let _db: NeonHttpDatabase<typeof schema> | null = null;

function getDb() {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum di-set");
    _db = drizzle(neon(url), { schema });
  }
  return _db;
}

/**
 * Lazy proxy: `neon()` (which throws without DATABASE_URL) is only called on
 * the first query, not at import. This lets `next build` compile DB-backed
 * routes/pages without env vars; queries still fail fast at runtime if the
 * URL is missing.
 */
export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get: (_target, prop, receiver) => Reflect.get(getDb(), prop, receiver),
});
