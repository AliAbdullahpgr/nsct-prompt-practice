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
