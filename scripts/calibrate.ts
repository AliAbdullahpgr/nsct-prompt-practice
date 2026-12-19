import { markScript } from "../lib/marker";
import { floodWarning, HEC_WEAK_SAMPLE } from "../lib/scenarios/flood-warning";

const samples = [
  { name: "HEC weak sample", expected: "about 15", script: HEC_WEAK_SAMPLE },
  { name: "HEC strong sample", expected: "100", script: floodWarning.modelAnswer! },
];

for (const { name, expected, script } of samples) {
  const started = Date.now();
  const report = await markScript(floodWarning, script);
  console.log(`\n${name}: ${report.total} (HEC: ${expected}), ${Math.round((Date.now() - started) / 1000)} s`);
  for (const { id, runLevels, marks, indicators, technicalError } of report.criteria) {
    const gaps = indicators.filter((entry) => entry.outcome !== "met").map((entry) => `${entry.id} ${entry.outcome}`);
    console.log(`  ${id} levels ${runLevels.join(" and ")}, ${marks} marks. ${gaps.join(", ")}${technicalError ? ` Error: ${technicalError}` : ""}`);
  }
}
