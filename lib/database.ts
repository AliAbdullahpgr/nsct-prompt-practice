import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

/** Runs a limit check and its write alone, so parallel requests cannot all pass the same check. */
export async function withLimitLock(statement: ReturnType<typeof sql>) {
  const [, rows] = await sql.transaction([sql`select pg_advisory_xact_lock(hashtext('usage-limits'))`, statement]);
  return rows;
}

export function isUuid(text: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text);
}
