import Link from "next/link";
import { NewScenario } from "@/components/new-scenario";
import { SiteHeader } from "@/components/site-header";
import { StartTest } from "@/components/start-test";
import { countUsedPrompts, listAttempts, type AttemptSummary } from "@/lib/attempts";
import { findPendingInvite } from "@/lib/admin-team";
import { requireStudent } from "@/lib/students";
import { MARKED_PROMPTS_PER_ACCOUNT, MIN_PROMPT_WORDS, SCENARIOS_PER_ACCOUNT, TEST_MINUTES } from "@/lib/limits";
import { SCENARIOS } from "@/lib/scenarios";
import { countCreatedScenarios, listSharedScenarios } from "@/lib/scenarios/stored";
import { formatMarks } from "@/lib/scoring";

export const metadata = { title: "Scenarios | NSCT Part B practice" };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});

function attemptOutcome({ id, status, is_saved, total, band, started_at }: AttemptSummary, now: number) {
  if (total !== null) return <Link href={`/report/${id}`}>{`${formatMarks(total)} / 100, ${band}`}</Link>;
  if (is_saved) return <Link href={`/report/${id}`}>{status === "marking" ? "Being marked" : "Saved, not marked"}</Link>;
  const isRunning = now - started_at.getTime() < TEST_MINUTES * 60_000;
  return isRunning ? <Link href={`/test/${id}`}>Continue writing</Link> : "Not submitted";
}

function scenarioName({ scenario_id, generated_title }: AttemptSummary) {
  const title = generated_title ?? SCENARIOS.find((scenario) => scenario.id === scenario_id)?.title;
  return title?.split(":")[0];
}

function ScenarioRow({ id, title, summary, origin }: { id: string; title: string; summary: string; origin: string }) {
  return (
    <li>
      <div>
        <h3>{title}</h3>
        <p>{summary}</p>
        <p className="origin">{origin}</p>
      </div>
      <StartTest scenarioId={id} title={title} />
    </li>
  );
}

export default async function PracticePage() {
  const session = await requireStudent();
  const [attempts, shared, usedPrompts, createdScenarios, invite] = await Promise.all([
    listAttempts(session.user.id),
    listSharedScenarios(session.user.id),
    countUsedPrompts(session.user.id),
    countCreatedScenarios(session.user.id),
    findPendingInvite(session.user.email),
  ]);
  const promptsLeft = Math.max(0, MARKED_PROMPTS_PER_ACCOUNT - usedPrompts);
  const scenariosLeft = Math.max(0, SCENARIOS_PER_ACCOUNT - createdScenarios);
  // eslint-disable-next-line react-hooks/purity -- rendered once per request on the server
  const now = Date.now();

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin={session.isAdmin} />
      <main className="practice">
        <h1>Choose a scenario</h1>
        <p className="lead">
          The clock starts when you open one. Have a quiet half hour ready, and no AI or notes, as in the real test.
        </p>
        {invite && (
          <p className="notice">
            You have been invited to be an admin.{" "}
            <Link href={`/auth/accept-invitation?invitationId=${invite}`}>See the invitation</Link>
          </p>
        )}
        <p className="origin">
          Practising as {session.student.name}, {session.student.institutionName}. <Link href="/profile">Change your details</Link>
        </p>
        <ul className="notice allowance">
          <li>
            <strong>{promptsLeft}</strong> of {MARKED_PROMPTS_PER_ACCOUNT} marked tests left on your account.
          </li>
          <li>
            <strong>{scenariosLeft}</strong> of {SCENARIOS_PER_ACCOUNT} random scenarios left to create.
          </li>
          <li>Each prompt needs at least {MIN_PROMPT_WORDS} words to be submitted.</li>
        </ul>
        <h2>HEC-style sample scenarios</h2>
        <ul className="scenarios">
          {SCENARIOS.map(({ id, title, summary, isOfficialSample }) => (
            <ScenarioRow
              key={id}
              id={id}
              title={title}
              summary={summary}
              origin={isOfficialSample ? "HEC's official sample" : "HEC-style sample"}
            />
          ))}
        </ul>
        <h2>Created by students</h2>
        <NewScenario />
        {shared.length === 0 ? (
          <p className="empty">Nobody has created one yet. Yours will be the first.</p>
        ) : (
          <ul className="scenarios">
            {shared.map(({ id, title, summary, isOwn }) => (
              <ScenarioRow
                key={id}
                id={id}
                title={title}
                summary={summary}
                origin={isOwn ? "Written by AI, created by you" : "Written by AI, created by another student"}
              />
            ))}
          </ul>
        )}
        <h2>Your tests</h2>
        {attempts.length === 0 ? (
          <p>No tests yet. Your marks will be listed here after your first one.</p>
        ) : (
          <table className="history">
            <thead>
              <tr>
                <th scope="col">Started</th>
                <th scope="col">Scenario</th>
                <th scope="col">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((attempt) => (
                <tr key={attempt.id}>
                  <td>{dateFormat.format(attempt.started_at)}</td>
                  <td>{scenarioName(attempt)}</td>
                  <td>{attemptOutcome(attempt, now)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  );
}
