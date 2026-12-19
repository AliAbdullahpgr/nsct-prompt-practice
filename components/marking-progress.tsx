import { AiProgress } from "@/components/ai-progress";
import { RUBRIC } from "@/lib/rubric";

export function MarkingProgress() {
  return (
    <AiProgress
      title="The AI is marking your prompt"
      duration="It marks twice and compares the two. This usually takes 1 to 2 minutes, and your prompt is already saved."
      rows={RUBRIC.map(({ name }) => name)}
      hintLabel="One thing it looks for"
      hints={RUBRIC.flatMap(({ indicators }) => indicators.map(({ text }) => text))}
    />
  );
}
