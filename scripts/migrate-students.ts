// One-off: adds the institutions and students tables and seeds the Multan list. Safe to run again.
import { neon } from "@neondatabase/serverless";
import { MULTAN_INSTITUTIONS } from "../lib/institutions";

const sql = neon(process.env.DATABASE_URL!);
await sql`create table if not exists institutions (
  id serial primary key,
  name text not null,
  short_name text,
  city text not null default 'Multan',
  is_listed boolean not null default true,
  created_by text,
  created_at timestamptz not null default now()
)`;
await sql`create unique index if not exists institutions_name_idx on institutions (lower(name))`;
await sql`create table if not exists students (
  user_id text primary key,
  name text not null,
  institution_id integer not null references institutions(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
)`;
await sql`create index if not exists students_institution_idx on students (institution_id)`;
for (const { name, shortName } of MULTAN_INSTITUTIONS) {
  await sql`insert into institutions (name, short_name) values (${name}, ${shortName}) on conflict (lower(name)) do nothing`;
}
const [{ count }] = await sql`select count(*)::int as count from institutions`;
console.log(`institutions: ${count}`);
