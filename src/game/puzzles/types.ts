export type RiddleCategory =
  | 'wordplay'
  | 'lateral'
  | 'abstract'
  | 'everyday'
  | 'technology'
  | 'logic'
  | 'nature';

/** Difficulty tier 1 (opener) → 6 (closer). One riddle of each tier is served per day, in order. */
export type Tier = 1 | 2 | 3 | 4 | 5 | 6;

export interface Riddle {
  /** Stable id. Never change an id once it has shipped — saved runs reference it. */
  id: string;
  tier: Tier;
  category: RiddleCategory;
  /** Display answer. */
  answer: string;
  /**
   * Exactly five clues, most cryptic first:
   * 1 cryptic · 2 double meaning · 3 unexpected trait · 4 strong context · 5 clear.
   */
  clues: [string, string, string, string, string];
  /** Other answers that should count as correct (synonyms, alternate spellings). */
  accept?: string[];
  /** Near-misses that must NOT be accepted by fuzzy matching. */
  reject?: string[];
  /** Shown after the round: how the clues point at the answer. */
  explanation: string;
}
