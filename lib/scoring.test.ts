import { describe, expect, it } from "vitest";
import { RUBRIC } from "./rubric";
import { bandFor, buildReport, copiedPercent, formatMarks, isQuoteInScript, levelFor, type MarkerRun } from "./scoring";

const SCRIPT = "Act as a critical reviewer. List the likely causes of the failure and the evidence for each.";
const QUOTE = "List the likely causes of the failure";

function run(present: (id: string) => boolean, changes: Partial<MarkerRun> = {}, evidence = QUOTE): MarkerRun {
  return {
    discipline: null,
    criteria: RUBRIC.map(({ id, indicators }) => ({
      id,
      indicators: indicators.map((indicator) => ({ id: indicator.id, present: present(indicator.id), evidence })),
      isGenericOnly: false,
      technicalError: null,
      feedback: "",
    })),
    isOffTopic: false,
    isExaminerDirected: false,
    isLowConfidence: false,
    ...changes,
  };
}

const met = (criterion: string, letters: string) => new Set([...letters].map((letter) => `${criterion}.${letter}`));

describe("levelFor follows HEC's level table", () => {
  it.each([
    ["C1", "abcd", 4],
    ["C1", "abde", 3],
    ["C1", "acde", 2],
    ["C1", "abd", 3],
    ["C1", "a", 1],
    ["C2", "abcde", 4],
    ["C2", "abdef", 3],
    ["C2", "adef", 2],
    ["C3", "abcdfg", 3],
    ["C3", "abcdeg", 4],
    ["C3", "abcd", 3],
    ["C3", "abdefg", 2],
    ["C4", "abcde", 4],
    ["C4", "abdef", 2],
    ["C5", "abcde", 4],
    ["C5", "abcd", 3],
    ["C5", "ab", 1],
    ["C5", "", 0],
  ] as const)("%s with %s is level %i", (criterion, letters, level) => {
    expect(levelFor(criterion, met(criterion, letters), false, false)).toBe(level);
  });

  it("caps a criterion with a technical error at level 3", () => {
    expect(levelFor("C1", met("C1", "abcde"), true, false)).toBe(3);
  });

  it("gives level 1 for generic statements in C1 and C4 only", () => {
    expect(levelFor("C4", new Set(), false, true)).toBe(1);
    expect(levelFor("C2", new Set(), false, true)).toBe(0);
  });
});

it.each([
  [80, "Distinguished"],
  [79.5, "Proficient"],
  [65, "Proficient"],
  [50, "Competent"],
  [49.75, "Not yet competent"],
])("%d falls in %s", (total, band) => expect(bandFor(total)).toBe(band));

it.each([
  [83.125, "83.1"],
  [79.96, "79.9"],
  [100, "100"],
])("%d is shown as %s", (marks, shown) => expect(formatMarks(marks)).toBe(shown));

describe("evidence quotes", () => {
  it("accepts differences in case, spacing and quote marks", () => {
    expect(isQuoteInScript("the student\u2019s  OWN words", "Use the student's own\nwords here")).toBe(true);
  });
  it("rejects empty, invented and partly invented quotes", () => {
    expect(isQuoteInScript("", SCRIPT)).toBe(false);
    expect(isQuoteInScript("compare two designs", SCRIPT)).toBe(false);
    expect(isQuoteInScript("critical reviewer ... compare two designs", SCRIPT)).toBe(false);
  });
});

describe("copiedPercent", () => {
  const scenario = "Six gauges go offline regularly because of power cuts, theft or vandalism in the district.";
  it("is 100 for pasted text and 0 for own words", () => {
    expect(copiedPercent(scenario, scenario)).toBe(100);
    expect(copiedPercent(SCRIPT, scenario)).toBe(0);
  });
});

describe("buildReport", () => {
  it("scores 100 when both runs credit everything", () => {
    const report = buildReport([run(() => true), run(() => true)], SCRIPT, "");
    expect(report.total).toBe(100);
    expect(report.band).toBe("Distinguished");
    expect(report.attributes.every((entry) => entry.isAttained)).toBe(true);
    expect(report.flags).toEqual([]);
  });

  it("gives nothing for indicators whose quote is not in the script", () => {
    const invented = run(() => true, {}, "words the student never wrote");
    expect(buildReport([invented, invented], SCRIPT, "").total).toBe(0);
  });

  it("averages runs and flags a gap of more than one level", () => {
    const report = buildReport([run(() => true), run((id) => id !== "C5.a" && !id.startsWith("C4"))], SCRIPT, "");
    expect(report.criteria.find((entry) => entry.id === "C5")).toMatchObject({ level: 3.5, marks: 8.75 });
    expect(report.criteria.find((entry) => entry.id === "C4")).toMatchObject({ level: 2, marks: 10 });
    expect(report.flags.filter((flag) => flag.includes("disagreed"))).toHaveLength(1);
  });

  it("marks a single run with whole levels and no partial indicators", () => {
    const report = buildReport([run((id) => !id.startsWith("C4"))], SCRIPT, "");
    expect(report.criteria.find((entry) => entry.id === "C5")).toMatchObject({ level: 4, runLevels: [4] });
    expect(report.criteria.flatMap((entry) => entry.indicators).some((entry) => entry.outcome === "partial")).toBe(false);
    expect(report.flags.filter((flag) => flag.includes("disagreed"))).toHaveLength(0);
  });

  it("scores an off-topic script 0 and flags it", () => {
    const offTopic = run(() => true, { isOffTopic: true });
    const report = buildReport([offTopic, offTopic], SCRIPT, "");
    expect(report.total).toBe(0);
    expect(report.flags).toContain("The prompt was judged off-topic, so it scores 0.");
  });
});
