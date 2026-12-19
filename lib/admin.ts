import { sql } from "./database";

export type InstitutionSummary = {
  id: number | null;
  name: string;
  isListed: boolean;
  students: number;
  marked: number;
  average: number | null;
  best: number | null;
};

export type StudentSummary = {
  userId: string;
  name: string;
  email: string;
  institutionName: string | null;
  tests: number;
  marked: number;
  average: number | null;
  best: number | null;
  lastActive: Date | null;
};

export async function platformTotals() {
  const [totals] = await sql`
    select
      (select count(*)::int from neon_auth."user") as accounts,
      (select count(*)::int from students) as students,
      (select count(*)::int from institutions where exists (select 1 from students s where s.institution_id = institutions.id)) as institutions,
      (select count(*)::int from attempts where report is not null) as marked,
      (select round(avg((report->>'total')::numeric), 1)::float from attempts where report is not null) as average`;
  return totals as { accounts: number; students: number; institutions: number; marked: number; average: number | null };
}

/** Every institution with students, plus one row (id null) for accounts that have not chosen one yet. */
export async function institutionSummaries(): Promise<InstitutionSummary[]> {
  return (await sql`
    with scores as (
      select a.user_id, (a.report->>'total')::numeric as total from attempts a where a.report is not null
    )
    select i.id, i.name, i.is_listed as "isListed",
      count(distinct s.user_id)::int as students,
      count(sc.total)::int as marked,
      round(avg(sc.total), 1)::float as average,
      max(sc.total)::float as best
    from institutions i
    join students s on s.institution_id = i.id
    left join scores sc on sc.user_id = s.user_id
    group by i.id
    union all
    select null, 'No institution yet', true,
      count(distinct u.id)::int, count(sc.total)::int, round(avg(sc.total), 1)::float, max(sc.total)::float
    from neon_auth."user" u
    left join scores sc on sc.user_id = u.id::text
    where not exists (select 1 from students s where s.user_id = u.id::text)
    order by students desc, name`) as InstitutionSummary[];
}

/** institutionId null lists accounts with no institution saved. */
export async function studentSummaries(institutionId: number | null): Promise<StudentSummary[]> {
  return (await sql`
    select u.id::text as "userId", coalesce(s.name, u.name) as name, u.email, i.name as "institutionName",
      count(a.id)::int as tests,
      count(a.report)::int as marked,
      round(avg((a.report->>'total')::numeric), 1)::float as average,
      max((a.report->>'total')::numeric)::float as best,
      max(a.started_at) as "lastActive"
    from neon_auth."user" u
    left join students s on s.user_id = u.id::text
    left join institutions i on i.id = s.institution_id
    left join attempts a on a.user_id = u.id::text
    where ${institutionId === null} and s.user_id is null or s.institution_id = ${institutionId}
    group by u.id, s.name, i.name
    order by "lastActive" desc nulls last, name`) as StudentSummary[];
}

export async function findInstitution(id: number) {
  const rows = await sql`select id, name, is_listed as "isListed" from institutions where id = ${id}`;
  return rows.at(0) as { id: number; name: string; isListed: boolean } | undefined;
}

export async function findAccount(userId: string) {
  const rows = await sql`
    select u.id::text as "userId", coalesce(s.name, u.name) as name, u.email, i.name as "institutionName",
      s.institution_id as "institutionId"
    from neon_auth."user" u
    left join students s on s.user_id = u.id::text
    left join institutions i on i.id = s.institution_id
    where u.id::text = ${userId}`;
  return rows.at(0) as
    | { userId: string; name: string; email: string; institutionName: string | null; institutionId: number | null }
    | undefined;
}
