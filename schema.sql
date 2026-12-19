create table attempts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  scenario_id text not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  marking_started_at timestamptz,
  prompt text,
  report jsonb,
  status text not null default 'writing' check (status in ('writing', 'marking', 'marked', 'failed'))
);
create index attempts_user_idx on attempts (user_id, started_at desc);

create table marking_runs (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  user_id text not null,
  created_at timestamptz not null default now(),
  failed boolean not null default false
);
create index marking_runs_created_idx on marking_runs (created_at);

create table generated_scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  setting text not null,
  scenario jsonb,
  created_at timestamptz not null default now()
);

-- Students pick a listed institution or type their own; typed ones are saved unlisted so the admin can see them.
create table institutions (
  id serial primary key,
  name text not null,
  short_name text,
  city text not null default 'Multan',
  is_listed boolean not null default true,
  created_by text,
  created_at timestamptz not null default now()
);
create unique index institutions_name_idx on institutions (lower(name));

create table students (
  user_id text primary key,
  name text not null,
  institution_id integer not null references institutions(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index students_institution_idx on students (institution_id);

-- What each invited admin may see. institution_id null means full access. Keyed by the invited email,
-- which Neon Auth requires the accepting account to have. Members of the admin team without a row get no access.
create table admin_grants (
  email text primary key,
  institution_id integer references institutions(id),
  granted_by text not null,
  created_at timestamptz not null default now()
);
