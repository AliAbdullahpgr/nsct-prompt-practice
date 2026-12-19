import { z } from "zod";
import type { Scenario } from ".";
import { requestJson } from "../model";
import { RUBRIC } from "../rubric";
import { floodWarning } from "./flood-warning";

const HEADINGS = ["What exists today", "The people involved", "What the stakeholders want (they disagree)", "Constraints"];

const text = z.string().trim().min(1);
const scenarioSchema = z.object({
  title: text.max(140),
  system: text.max(60),
  audience: text.max(100),
  summary: text.max(220),
  intro: z.array(text).min(2).max(3),
  sections: z
    .array(z.object({ heading: text, points: z.array(text).min(4).max(7) }))
    .length(HEADINGS.length)
    .refine((sections) => sections.every(({ heading }, index) => heading === HEADINGS[index]), { message: "Wrong headings" }),
  markerNotes: z
    .array(z.string().regex(/^C[1-5]\.[a-g]: /))
    .min(14)
    .refine((notes) => ["C1", "C2", "C3", "C4"].every((id) => notes.some((note) => note.startsWith(id))), {
      message: "Notes must cover C1 to C4",
    }),
});

const { title, system, audience, summary, intro, sections, markerNotes } = floodWarning;
const EXAMPLE = JSON.stringify({ title, system, audience, summary, intro, sections, markerNotes });

const SYSTEM_PROMPT = `You write scenarios for the prompt-writing task of a national computing competency test in Pakistan. A student reads the scenario and writes a prompt asking an AI assistant to design a solution. Examiners mark that prompt with this rubric:

${RUBRIC.flatMap(({ indicators }) => indicators.map(({ id, text: indicator }) => `${id} ${indicator}`)).join("\n")}

Here is the official sample, as JSON:
${EXAMPLE}

Write a new scenario in the same JSON shape on the setting the user gives. Requirements:
1. Use the sample for shape and difficulty only. Do not reuse its sentences, failure, stakeholders' demands or figures. Invent the place, the system name, the figures and the people. Use no real person, company, party or place smaller than a country or major river.
2. The intro describes a past failure with real harm, and an inquiry that could not agree on the cause. Give four plausible causes of different kinds, such as hardware, software or model, process, and human behaviour. Never say which is right.
3. The last intro paragraph says who hired the team, what the system must do, and a deadline in months.
4. Use exactly these section headings in this order: ${HEADINGS.map((heading) => `"${heading}"`).join(", ")}.
5. Include messy or missing data, an existing system that is hard to integrate, a very small IT team, vulnerable groups who could be left out, a fake or misleading message, and someone powerful with an interest in the outcome.
6. Give stakeholders measurable targets that pull against each other.
7. Constraints cover capital and running budgets in PKR, data protection, the environment, and working when internet, power and mobile networks fail.
8. The system must need sensing or data collection, networks, data, AI models, software, security and people.
9. Do not hint at the solution or the rubric in the scenario itself. Keep the title, intro and sections to 450 to 600 words in plain English a final-year student from any region can follow. Do not use dashes as punctuation.
10. markerNotes are for the examiner only. Follow the sample's format ("C1.a: ...") with one note for each indicator of C1 to C4 that has scenario-specific content.
11. The title has the form "Name: a ... system for Place". The summary is one sentence about the failure, without naming a cause.

Output only the JSON object.`;

export async function generateScenario(setting: string): Promise<Omit<Scenario, "id" | "isOfficialSample">> {
  return requestJson({
    system: SYSTEM_PROMPT,
    user: `Setting: ${setting}`,
    temperature: 1,
    parse: (json) => scenarioSchema.parse(json),
  });
}
