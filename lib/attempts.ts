import { isUuid, sql, withLimitLock } from "./database";
import {
  MARKING_STALLED_MINUTES,
  MARKED_PROMPTS_PER_ACCOUNT,
  MARKINGS_PER_ATTEMPT,
  MARKINGS_PER_DAY,
  TEST_MINUTES,
} from "./limits";
import type { Report } from "./scoring";

export type Attempt = {
  id: string;
  scenario_id: string;
  started_at: Date;
  submitted_at: Date | null;
  marking_started_at: Date | null;
  prompt: string | null;
  report: Report | null;
  status: "writing" | "marking" | "marked" | "failed";
};

export type AttemptSummary = {
  id: string;
  scenario_id: string;
  started_at: Date;
  status: Attempt["status"];
  is_saved: boolean;
  total: number | null;
  band: string | null;
  generated_title: string | null;
};

/** Only what a list needs: the full prompt and report stay in the database until a report is opened. */
export async function listAttempts(userId: string) {
  return (await sql`
    select a.id, a.scenario_id, a.started_at, a.status, a.prompt is not null as is_saved,
      (a.report->>'total')::float as total, a.report->>'band' as band,
      g.scenario->>'title' as generated_title
    from attempts a left join generated_scenarios g on g.id::text = a.scenario_id
    where a.user_id = ${userId} order by a.started_at desc limit 50`) as AttemptSummary[];
}

export async function findAttempt(id: string, userId: string) {
  if (!isUuid(id)) return undefined;
  const rows = (await sql`
    select id, scenario_id, started_at, submitted_at, marking_started_at, prompt, report, status from attempts
    where id = ${id} and user_id = ${userId}`) as Attempt[];
  return rows.at(0);
}

/** For the platform admin, who may open anyone's attempt. */
export async function findAnyAttempt(id: string) {
  if (!isUuid(id)) return undefined;
  const rows = (await sql`
    select id, user_id, scenario_id, started_at, submitted_at, marking_started_at, prompt, report, status from attempts
    where id = ${id}`) as (Attempt & { user_id: string })[];
  return rows.at(0);
}

/** Failed markings are left out, so an AI outage never uses up someone's allowance. */
export async function countUsedPrompts(userId: string): Promise<number> {
  const [{ used }] = await sql`
    select count(*)::int as used from attempts where user_id = ${userId} and status in ('marking', 'marked')`;
  return used;
}

export async function hasUsedAllPrompts(userId: string) {
  return (await countUsedPrompts(userId)) >= MARKED_PROMPTS_PER_ACCOUNT;
}

/** Returns the running attempt for this scenario if there is one, otherwise a fresh one. */
export async function openAttempt(userId: string, scenarioId: string): Promise<string> {
  const running = await sql`
    select id from attempts
    where user_id = ${userId} and scenario_id = ${scenarioId} and prompt is null
      and started_at > now() - make_interval(mins => ${TEST_MINUTES}::int)
    order by started_at desc limit 1`;
  if (running.length) return running[0].id;
  const [created] = await sql`
    insert into attempts (user_id, scenario_id) values (${userId}, ${scenarioId}) returning id`;
  return created.id;
}

/** Keeps the first submitted text, so a failed marking can be repeated but not rewritten. */
export async function savePrompt(id: string, userId: string, prompt: string) {
  await sql`
    update attempts set prompt = ${prompt}, submitted_at = now()
    where id = ${id} and user_id = ${userId} and prompt is null`;
}

/** Moves an attempt into marking exactly once, unless an earlier marking failed or stalled. */
export async function claimMarking(id: string, userId: string) {
  const claimed = await withLimitLock(sql`
    with claim as (
      update attempts set status = 'marking', marking_started_at = now()
      where id = ${id} and user_id = ${userId} and prompt is not null
        and (status in ('writing', 'failed')
          or (status = 'marking' and marking_started_at < now() - make_interval(mins => ${MARKING_STALLED_MINUTES}::int)))
        and (select count(*) from marking_runs where created_at > now() - interval '1 day') < ${MARKINGS_PER_DAY}::int
        and (select count(*) from attempts where user_id = ${userId} and id <> ${id} and status in ('marking', 'marked'))
          < ${MARKED_PROMPTS_PER_ACCOUNT}::int
        and (select count(*) from marking_runs where attempt_id = ${id}) < ${MARKINGS_PER_ATTEMPT}::int
      returning id, user_id
    )
    insert into marking_runs (attempt_id, user_id) select id, user_id from claim returning id`);
  return claimed.at(0)?.id as string | undefined;
}

export async function saveReport(id: string, report: Report) {
  await sql`update attempts set status = 'marked', report = ${JSON.stringify(report)}::jsonb where id = ${id}`;
}

export async function recordMarkingFailure(id: string, runId: string) {
  await sql.transaction([
    sql`update attempts set status = 'failed' where id = ${id}`,
    sql`update marking_runs set failed = true where id = ${runId}`,
  ]);
}
