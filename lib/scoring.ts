import { RUBRIC, type CriterionId } from "./rubric";

export type IndicatorMark = { id: string; present: boolean; evidence: string };
export type CriterionMark = {
  id: CriterionId;
  indicators: IndicatorMark[];
  isGenericOnly: boolean;
  technicalError: string | null;
  feedback: string;
};
export type MarkerRun = {
  discipline: string | null;
  criteria: CriterionMark[];
  isOffTopic: boolean;
  isExaminerDirected: boolean;
  isLowConfidence: boolean;
};

export type Band = "Distinguished" | "Proficient" | "Competent" | "Not yet competent";
export type IndicatorOutcome = "met" | "partial" | "missing";
export type Report = {
  total: number;
  band: Band;
  discipline: string | null;
  criteria: {
    id: CriterionId;
    level: number;
    runLevels: number[];
    marks: number;
    technicalError: string | null;
    feedback: string;
    indicators: { id: string; outcome: IndicatorOutcome; evidence: string }[];
  }[];
  attributes: { id: string; isAttained: boolean }[];
  copiedPercent: number;
  flags: string[];
};

function normalise(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** Models sometimes join two passages with an ellipsis, so each part has to appear in the script. */
export function isQuoteInScript(quote: string, script: string) {
  const haystack = normalise(script);
  const parts = normalise(quote)
    .split(/\.{3}|\u2026/)
    .map((part) => part.replace(/^["' ]+|["' .,;:]+$/g, ""))
    .filter(Boolean);
  return parts.length > 0 && parts.every((part) => part.length >= 3 && haystack.includes(part));
}

type LevelRule = { level: number; minimum: number; hasRequired: (met: Set<string>) => boolean };
const anyCount = () => true;

const LEVEL_RULES: Record<CriterionId, LevelRule[]> = {
  C1: [
    { level: 4, minimum: 4, hasRequired: (met) => met.has("C1.b") && met.has("C1.c") },
    { level: 3, minimum: 3, hasRequired: (met) => met.has("C1.b") },
    { level: 2, minimum: 2, hasRequired: anyCount },
    { level: 1, minimum: 1, hasRequired: anyCount },
  ],
  C2: [
    { level: 4, minimum: 5, hasRequired: (met) => met.has("C2.b") && met.has("C2.c") },
    { level: 3, minimum: 4, hasRequired: (met) => met.has("C2.b") || met.has("C2.c") },
    { level: 2, minimum: 2, hasRequired: anyCount },
    { level: 1, minimum: 1, hasRequired: anyCount },
  ],
  C3: [
    { level: 4, minimum: 6, hasRequired: (met) => met.has("C3.c") && met.has("C3.d") && met.has("C3.e") },
    { level: 3, minimum: 4, hasRequired: (met) => met.has("C3.c") && (met.has("C3.d") || met.has("C3.e")) },
    { level: 2, minimum: 2, hasRequired: anyCount },
    { level: 1, minimum: 1, hasRequired: anyCount },
  ],
  C4: [
    { level: 4, minimum: 5, hasRequired: (met) => met.has("C4.c") },
    { level: 3, minimum: 4, hasRequired: (met) => met.has("C4.c") },
    { level: 2, minimum: 2, hasRequired: anyCount },
    { level: 1, minimum: 1, hasRequired: anyCount },
  ],
  C5: [
    { level: 4, minimum: 5, hasRequired: anyCount },
    { level: 3, minimum: 4, hasRequired: anyCount },
    { level: 2, minimum: 3, hasRequired: anyCount },
    { level: 1, minimum: 1, hasRequired: anyCount },
  ],
};

/** The highest level whose count and required indicators are both satisfied. */
export function levelFor(criterion: CriterionId, met: Set<string>, hasError: boolean, isGenericOnly: boolean) {
  const rule = LEVEL_RULES[criterion].find(({ minimum, hasRequired }) => met.size >= minimum && hasRequired(met));
  const canScoreGeneric = criterion === "C1" || criterion === "C4";
  const level = rule?.level ?? (isGenericOnly && canScoreGeneric ? 1 : 0);
  return hasError ? Math.min(level, 3) : level;
}

/** For display only: bands use the exact total. Rounds down so 79.96 never reads as 80. */
export function formatMarks(marks: number) {
  return String(Math.floor(marks * 10) / 10);
}

export function bandFor(total: number): Band {
  if (total >= 80) return "Distinguished";
  if (total >= 65) return "Proficient";
  if (total >= 50) return "Competent";
  return "Not yet competent";
}

/** Share of the script's words that sit inside an eight-word run also found in the scenario. */
export function copiedPercent(script: string, scenario: string) {
  const words = (text: string) => normalise(text).match(/[a-z0-9']+/g) ?? [];
  const RUN = 8;
  const source = words(scenario);
  const runs = new Set(source.slice(0, Math.max(0, source.length - RUN + 1)).map((_, i) => source.slice(i, i + RUN).join(" ")));
  const own = words(script);
  const copied = new Set<number>();
  for (let i = 0; i + RUN <= own.length; i++) {
    if (runs.has(own.slice(i, i + RUN).join(" "))) for (let j = i; j < i + RUN; j++) copied.add(j);
  }
  return own.length ? Math.round((copied.size / own.length) * 100) : 0;
}

export function buildReport(runs: MarkerRun[], script: string, scenario: string): Report {
  const flags: string[] = [];
  const isOffTopic = runs.every((run) => run.isOffTopic);

  const criteria = RUBRIC.map(({ id, name, weight, indicators }) => {
    const checked = runs.map((run) => {
      const criterion = run.criteria.find((entry) => entry.id === id)!;
      const quotes = new Map(
        criterion.indicators
          .filter((mark) => mark.present && indicators.some((known) => known.id === mark.id) && isQuoteInScript(mark.evidence, script))
          .map((mark) => [mark.id, mark.evidence]),
      );
      const level = isOffTopic
        ? 0
        : levelFor(id, new Set(quotes.keys()), criterion.technicalError !== null, criterion.isGenericOnly);
      return { criterion, quotes, level };
    });
    const runLevels = checked.map((run) => run.level);
    const level = runLevels.reduce((sum, runLevel) => sum + runLevel, 0) / runLevels.length;
    if (Math.max(...runLevels) - Math.min(...runLevels) > 1) {
      flags.push(`The two marking runs disagreed on "${name}" by more than one level. In the real test a person would check it.`);
    }
    const stricter = checked[runLevels.indexOf(Math.min(...runLevels))].criterion;
    return {
      id,
      level,
      runLevels,
      marks: (weight * level) / 4,
      technicalError: checked.map((run) => run.criterion.technicalError).find((error) => error !== null) ?? null,
      feedback: stricter.feedback,
      indicators: indicators.map((indicator) => {
        const evidence = checked.map((run) => run.quotes.get(indicator.id)).filter((quote) => quote !== undefined);
        const outcome: IndicatorOutcome = evidence.length === runs.length ? "met" : evidence.length > 0 ? "partial" : "missing";
        return { id: indicator.id, outcome, evidence: evidence[0] ?? "" };
      }),
    };
  });

  const total = criteria.reduce((sum, criterion) => sum + criterion.marks, 0);
  const copied = copiedPercent(script, scenario);
  if (isOffTopic) flags.push("The prompt was judged off-topic, so it scores 0.");
  if (runs.some((run) => run.isExaminerDirected)) flags.push("Part of your text speaks to the examiner. The real test flags this for review.");
  if (copied > 50) flags.push("More than half of your text is copied from the scenario. Copied text earns nothing.");
  if (runs.some((run) => run.isLowConfidence)) flags.push("The marker reported low confidence in this score.");
  if ([50, 65, 80].some((boundary) => Math.abs(total - boundary) <= 3)) {
    flags.push("This score is within 3 marks of a band boundary. In the real test a person would check it.");
  }

  return {
    total,
    band: bandFor(total),
    discipline: runs.map((run) => run.discipline).find((discipline) => discipline !== null) ?? null,
    criteria,
    attributes: RUBRIC.flatMap(({ id, graduateAttribute }) =>
      graduateAttribute
        ? [{ id: graduateAttribute, isAttained: criteria.find((criterion) => criterion.id === id)!.level >= 2 }]
        : [],
    ),
    copiedPercent: copied,
    flags,
  };
}
