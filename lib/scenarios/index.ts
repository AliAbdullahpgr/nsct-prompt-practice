import { bloodBank } from "./blood-bank";
import { floodWarning } from "./flood-warning";
import { heatwave } from "./heatwave";
import { landRecords } from "./land-records";

export type Scenario = {
  id: string;
  title: string;
  system: string;
  audience: string;
  isOfficialSample: boolean;
  summary: string;
  intro: string[];
  sections: { heading: string; points: string[] }[];
  markerNotes: string[];
  modelAnswer?: string;
};

export const SCENARIOS: Scenario[] = [floodWarning, heatwave, landRecords, bloodBank];

export function scenarioText({ title, intro, sections }: Scenario) {
  const body = sections.map(({ heading, points }) => `${heading}\n${points.map((point) => `- ${point}`).join("\n")}`);
  return [title, ...intro, ...body].join("\n\n");
}
