// One-off: adds the admin_grants table. Safe to run again.
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
await sql`create table if not exists admin_grants (
  email text primary key,
  institution_id integer references institutions(id),
  granted_by text not null,
  created_at timestamptz not null default now()
)`;
console.log("admin_grants ready");
