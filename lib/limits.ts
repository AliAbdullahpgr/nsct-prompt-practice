export const TEST_MINUTES = 30;
/** Totals for the life of an account. The pages only mention them once they are reached. */
export const MARKED_PROMPTS_PER_ACCOUNT = 30;
export const SCENARIOS_PER_ACCOUNT = 5;
/** Caps what one day can cost the API plan, across all users. */
export const MARKINGS_PER_DAY = 500;
export const MARKINGS_PER_ATTEMPT = 3;
export const SCENARIOS_PER_DAY = 150;
/** A marking still running after this long has died with its server. */
export const MARKING_STALLED_MINUTES = 6;
export const MAX_PROMPT_CHARACTERS = 12_000;
export const MIN_PROMPT_WORDS = 300;

export function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
