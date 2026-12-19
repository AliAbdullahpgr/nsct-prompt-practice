import { notFound, redirect } from "next/navigation";
import { AnswerSheet } from "@/components/answer-sheet";
import { findAttempt } from "@/lib/attempts";
import { auth } from "@/lib/auth/server";
import { TEST_MINUTES } from "@/lib/limits";
import { TASK_POINTS, TASK_RULES, taskText } from "@/lib/rubric";
import { findScenario } from "@/lib/scenarios/stored";

export const metadata = { title: "Test in progress | NSCT Part B practice" };

export default async function TestPage({ params }: PageProps<"/test/[id]">) {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const { id } = await params;
  const attempt = await findAttempt(id, session.user.id);
  const scenario = attempt && (await findScenario(attempt.scenario_id));
  if (!attempt || !scenario) notFound();
  if (attempt.prompt !== null) redirect(`/report/${id}`);

  // eslint-disable-next-line react-hooks/purity -- rendered once per request on the server
  const remainingMs = attempt.started_at.getTime() + TEST_MINUTES * 60_000 - Date.now();

  return (
    <AnswerSheet attemptId={id} remainingMs={remainingMs}>
      <h1>{scenario.title}</h1>
      {scenario.intro.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {scenario.sections.map(({ heading, points }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <ul>
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}
      <section className="task">
        <h2>Your task (30 minutes)</h2>
        {taskText(scenario.system, scenario.audience).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>A strong prompt will usually:</p>
        <ol>
          {TASK_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ol>
        <p>{TASK_RULES}</p>
      </section>
    </AnswerSheet>
  );
}
