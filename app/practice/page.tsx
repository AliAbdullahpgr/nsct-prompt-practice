import Link from "next/link";
import { redirect } from "next/navigation";
import { NewScenario } from "@/components/new-scenario";
import { SiteHeader } from "@/components/site-header";
import { StartTest } from "@/components/start-test";
import { listAttempts, type Attempt } from "@/lib/attempts";
import { auth } from "@/lib/auth/server";
import { TEST_MINUTES } from "@/lib/limits";
import { SCENARIOS } from "@/lib/scenarios";
import { listSharedScenarios } from "@/lib/scenarios/stored";
import { formatMarks } from "@/lib/scoring";

export const metadata = { title: "Scenarios | NSCT Part B practice" };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Karachi",
});

function attemptOutcome({ id, status, prompt, report, started_at }: Attempt, now: number) {
  if (report) return <Link href={`/report/${id}`}>{`${formatMarks(report.total)} / 100, ${report.band}`}</Link>;
  if (prompt !== null) return <Link href={`/report/${id}`}>{status === "marking" ? "Being marked" : "Saved, not marked"}</Link>;
  const isRunning = now - started_at.getTime() < TEST_MINUTES * 60_000;
  return isRunning ? <Link href={`/test/${id}`}>Continue writing</Link> : "Not submitted";
}

function scenarioName({ scenario_id, generated_title }: Awaited<ReturnType<typeof listAttempts>>[number]) {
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
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const [attempts, shared] = await Promise.all([listAttempts(session.user.id), listSharedScenarios(session.user.id)]);
  // eslint-disable-next-line react-hooks/purity -- rendered once per request on the server
  const now = Date.now();

  return (
    <>
      <SiteHeader name={session.user.name} />
      <main className="practice">
        <h1>Choose a scenario</h1>
        <p className="lead">
          The clock starts when you open one. Have a quiet half hour ready, and no AI or notes, as in the real test.
        </p>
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
