import { auth } from "@/lib/auth/server";
import { SCENARIOS_PER_ACCOUNT } from "@/lib/limits";
import { generateScenario } from "@/lib/scenarios/generate";
import { hasUsedAllScenarios, reserveScenario, saveScenario } from "@/lib/scenarios/stored";

export const maxDuration = 300;

export async function POST() {
  const { data: session } = await auth.getSession();
  if (!session?.user) return Response.json({ message: "Your session has ended. Sign in again." }, { status: 401 });

  const reserved = await reserveScenario(session.user.id);
  if (!reserved) {
    const message = (await hasUsedAllScenarios(session.user.id))
      ? `You have created all ${SCENARIOS_PER_ACCOUNT} scenarios allowed on this account. You can still practise on any scenario in the list.`
      : "No more scenarios can be created right now. Try again tomorrow, or practise on one from the list.";
    return Response.json({ message }, { status: 429 });
  }
  try {
    await saveScenario(reserved.id, await generateScenario(reserved.setting));
    return Response.json({ id: reserved.id });
  } catch (error) {
    console.error(`Generating scenario ${reserved.id} failed`, error);
    return Response.json({ message: "The AI did not return a usable scenario. Try again." }, { status: 502 });
  }
}
