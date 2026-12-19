import { auth } from "@/lib/auth/server";
import { claimMarking, findAttempt, recordMarkingFailure, savePrompt, saveReport } from "@/lib/attempts";
import { countWords, MAX_PROMPT_CHARACTERS, MIN_PROMPT_WORDS } from "@/lib/limits";
import { markScript } from "@/lib/marker";
import { findScenario } from "@/lib/scenarios/stored";

export const maxDuration = 300;

function refuse(status: number, message: string) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request, { params }: RouteContext<"/api/attempts/[id]/mark">) {
  const { data: session } = await auth.getSession();
  if (!session?.user) return refuse(401, "Your session has ended. Sign in again in another tab, then submit.");

  const { id } = await params;
  const userId = session.user.id;
  const attempt = await findAttempt(id, userId);
  const scenario = attempt && (await findScenario(attempt.scenario_id));
  if (!attempt || !scenario) return refuse(404, "This test was not found on your account.");
  if (attempt.status === "marked") return Response.json({ status: "marked" });

  let script = attempt.prompt;
  if (script === null) {
    const body = await request.json().catch(() => null);
    const submitted: unknown = body?.prompt;
    if (typeof submitted !== "string" || countWords(submitted) < MIN_PROMPT_WORDS) {
      return refuse(400, `Write at least ${MIN_PROMPT_WORDS} words before you submit.`);
    }
    if (submitted.length > MAX_PROMPT_CHARACTERS) {
      return refuse(400, `Your prompt is over ${MAX_PROMPT_CHARACTERS.toLocaleString("en")} characters. Shorten it and submit again.`);
    }
    await savePrompt(id, userId, submitted);
    script = submitted;
  }

  const runId = await claimMarking(id, userId);
  if (!runId) {
    return refuse(429, "Your prompt is saved, but it can't be marked now. Either it is already being marked or a marking limit was reached. Check this report later.");
  }

  try {
    await saveReport(id, await markScript(scenario, script));
    return Response.json({ status: "marked" });
  } catch (error) {
    console.error(`Marking attempt ${id} failed`, error);
    await recordMarkingFailure(id, runId);
    return refuse(502, "Your prompt is saved, but the AI marker did not return a usable result. Try marking it again.");
  }
}
