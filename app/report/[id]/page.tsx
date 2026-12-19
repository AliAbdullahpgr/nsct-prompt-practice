import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LevelBubbles } from "@/components/level-bubbles";
import { MarkAgain } from "@/components/mark-again";
import { WatchMarking } from "@/components/watch-marking";
import { SiteHeader } from "@/components/site-header";
import { findAnyAttempt, findAttempt, type Attempt } from "@/lib/attempts";
import { requireStudent } from "@/lib/students";
import { findAccount } from "@/lib/admin";
import { canSeeInstitution } from "@/lib/admin-team";
import { countWords, MARKING_STALLED_MINUTES, TEST_MINUTES } from "@/lib/limits";
import { RUBRIC } from "@/lib/rubric";
import { findScenario } from "@/lib/scenarios/stored";
import { formatMarks, type IndicatorOutcome, type Report } from "@/lib/scoring";

export const metadata = { title: "Report | NSCT Part B practice" };

const OUTCOME_LABEL: Record<IndicatorOutcome, string> = {
  met: "Found",
  partial: "Found in one run only",
  missing: "Missing",
};

function minutesUsed({ started_at, submitted_at }: Attempt) {
  return submitted_at ? Math.max(1, Math.round((submitted_at.getTime() - started_at.getTime()) / 60_000)) : 0;
}

function Criterion({ criterion, scored }: { criterion: (typeof RUBRIC)[number]; scored: Report["criteria"][number] }) {
  return (
    <section className="criterion">
      <header>
        <h2>{criterion.name}</h2>
        <LevelBubbles runLevels={scored.runLevels} />
        <p className="marks">
          {formatMarks(scored.marks)} <span>of {criterion.weight}</span>
        </p>
      </header>
      <p className="feedback">{scored.feedback}</p>
      {scored.technicalError && <p className="notice">Technical error, which caps this part at level 3: {scored.technicalError}</p>}
      <ul>
        {criterion.indicators.map((indicator) => {
          const { outcome, evidence } = scored.indicators.find((entry) => entry.id === indicator.id)!;
          return (
            <li key={indicator.id} data-outcome={outcome}>
              <span className="outcome">{OUTCOME_LABEL[outcome]}</span>
              <div>
                <p>{indicator.text}</p>
                {evidence && <blockquote>{evidence}</blockquote>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function ReportPage({ params }: PageProps<"/report/[id]">) {
  const session = await requireStudent();
  const { id } = await params;
  const owned = await findAttempt(id, session.user.id);
  const anyAttempt = !owned && session.access ? await findAnyAttempt(id) : undefined;
  const anyOwner = anyAttempt ? await findAccount(anyAttempt.user_id) : undefined;
  const isVisible = anyOwner !== undefined && canSeeInstitution(session.access, anyOwner.institutionId);
  const attempt = owned ?? (isVisible ? anyAttempt : undefined);
  const owner = isVisible ? anyOwner : undefined;
  const scenario = attempt && (await findScenario(attempt.scenario_id));
  if (!attempt || !scenario) notFound();
  if (attempt.prompt === null) {
    if (owned) redirect(`/test/${id}`);
    notFound();
  }

  const { report, prompt } = attempt;
  const minutes = minutesUsed(attempt);
  const isMarking =
    attempt.status === "marking" &&
    // eslint-disable-next-line react-hooks/purity -- rendered once per request on the server
    Date.now() - attempt.marking_started_at!.getTime() < MARKING_STALLED_MINUTES * 60_000;

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin={session.isAdmin} />
      <main className="report">
        {owner && (
          <p className="notice">
            Admin view: {owner.name}, {owner.institutionName ?? "no institution yet"}.
          </p>
        )}
        <p className="origin">{scenario.title}</p>
        {report ? (
          <>
            <div className="result">
              <h1 className="total">
                {formatMarks(report.total)} <span>out of 100</span>
              </h1>
              <p className="band">{report.band}</p>
              <p>
                {countWords(prompt)} words in {minutes} {minutes === 1 ? "minute" : "minutes"}
                {minutes > TEST_MINUTES + 1 && ", over the 30-minute limit"}. {report.copiedPercent}% copied from the scenario.
              </p>
              <p>
                Graduate attributes attained:{" "}
                {report.attributes.filter((entry) => entry.isAttained).map((entry) => entry.id).join(", ") || "none yet"}. Each
                needs level 2 or above.
              </p>
            </div>
            {report.flags.length > 0 && (
              <ul className="notice">
                {report.flags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            )}
            {RUBRIC.map((criterion) => (
              <Criterion
                key={criterion.id}
                criterion={criterion}
                scored={report.criteria.find((entry) => entry.id === criterion.id)!}
              />
            ))}
            <p className="fine-print">
              Marked by AI against HEC&apos;s published rubric. This is an estimate for practice, not an official score.
            </p>
          </>
        ) : isMarking ? (
          <WatchMarking />
        ) : (
          <div className="result">
            <h1>Saved, not marked yet</h1>
            <p>The AI could not finish marking this prompt. Your text is safe, and you can ask it to mark again.</p>
            {owner ? <p>Only the student can ask for it to be marked again.</p> : <MarkAgain attemptId={id} />}
          </div>
        )}
        <details>
          <summary>{owner ? "Their prompt" : "Your prompt"}</summary>
          <pre>{prompt}</pre>
        </details>
        {report && scenario.modelAnswer && (
          <details>
            <summary>HEC&apos;s sample answer that scores 100</summary>
            <pre>{scenario.modelAnswer}</pre>
          </details>
        )}
        <p>
          {owner ? <Link href={`/admin/students/${owner.userId}`}>Back to {owner.name}</Link> : <Link href="/practice">Back to scenarios</Link>}
        </p>
      </main>
    </>
  );
}
