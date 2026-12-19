import { SCENARIOS, type Scenario } from ".";
import { isUuid, sql, withLimitLock } from "../database";
import { SCENARIOS_PER_ACCOUNT, SCENARIOS_PER_DAY } from "../limits";
import { SETTINGS } from "./settings";

type StoredRow = { id: string; scenario: Omit<Scenario, "id" | "isOfficialSample"> };

/** Everyone's scenarios. The creator's identity stays on the server, and so does the text, which is only shown once the clock runs. */
export async function listSharedScenarios(userId: string) {
  return (await sql`
    select id, scenario->>'title' as title, scenario->>'summary' as summary, user_id = ${userId} as "isOwn"
    from generated_scenarios
    where scenario is not null order by created_at desc limit 100`) as {
    id: string;
    title: string;
    summary: string;
    isOwn: boolean;
  }[];
}

export async function findScenario(id: string): Promise<Scenario | undefined> {
  const builtIn = SCENARIOS.find((scenario) => scenario.id === id);
  if (builtIn || !isUuid(id)) return builtIn;
  const rows = (await sql`
    select id, scenario from generated_scenarios
    where id = ${id} and scenario is not null`) as StoredRow[];
  const stored = rows.at(0);
  return stored && { ...stored.scenario, id: stored.id, isOfficialSample: false };
}

export async function countCreatedScenarios(userId: string): Promise<number> {
  const [{ created }] = await sql`
    select count(*)::int as created from generated_scenarios where user_id = ${userId} and scenario is not null`;
  return created;
}

export async function hasUsedAllScenarios(userId: string) {
  return (await countCreatedScenarios(userId)) >= SCENARIOS_PER_ACCOUNT;
}

/**
 * Reserves one generation before the model is called. Failed calls count towards the app's daily cap, because
 * they cost money, but only count towards the account while they could still be running.
 */
export async function reserveScenario(userId: string): Promise<{ id: string; setting: string } | undefined> {
  const used = await sql`select setting, count(*)::int as uses from generated_scenarios group by setting`;
  const usesOf = (setting: string): number => used.find((row) => row.setting === setting)?.uses ?? 0;
  const fewestUses = Math.min(...SETTINGS.map(usesOf));
  const choices = SETTINGS.filter((setting) => usesOf(setting) === fewestUses);
  const setting = choices[Math.floor(Math.random() * choices.length)];
  const rows = await withLimitLock(sql`
    insert into generated_scenarios (user_id, setting)
    select ${userId}, ${setting}
    where (select count(*) from generated_scenarios
        where user_id = ${userId} and (scenario is not null or created_at > now() - interval '5 minutes'))
        < ${SCENARIOS_PER_ACCOUNT}::int
      and (select count(*) from generated_scenarios
        where created_at > now() - interval '1 day') < ${SCENARIOS_PER_DAY}::int
    returning id, setting`);
  return rows.at(0) as { id: string; setting: string } | undefined;
}

export async function saveScenario(id: string, scenario: StoredRow["scenario"]) {
  await sql`update generated_scenarios set scenario = ${JSON.stringify(scenario)}::jsonb where id = ${id}`;
}
