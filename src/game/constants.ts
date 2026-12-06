/** Core competitive rules. Changing these changes the game — keep them in one place. */
export const ROUNDS_PER_DAY = 6;
export const CLUES_PER_ROUND = 5;
export const ROUND_SECONDS = 60;
export const ROUND_MS = ROUND_SECONDS * 1000;
export const URGENT_SECONDS = 10;
export const REVIVES_PER_DAY = 1;

/** Base jump distance (meters) indexed by clues used − 1. */
export const BASE_DISTANCE = [10, 8, 6, 4, 2] as const;

/** Each consecutive correct answer adds this to the momentum multiplier. */
export const MOMENTUM_STEP = 0.5;

export function multiplierForStreak(streak: number): number {
  return 1 + MOMENTUM_STEP * Math.max(0, streak);
}

export function baseDistance(cluesUsed: number): number {
  const i = Math.min(Math.max(cluesUsed, 1), CLUES_PER_ROUND) - 1;
  return BASE_DISTANCE[i];
}

export function potentialDistance(cluesUsed: number, streak: number): number {
  return baseDistance(cluesUsed) * multiplierForStreak(streak);
}

/** 10m × (1 + 1.5 + 2 + 2.5 + 3 + 3.5) = 135m */
export const MAX_DAILY_DISTANCE = Array.from({ length: ROUNDS_PER_DAY }, (_, i) =>
  BASE_DISTANCE[0] * multiplierForStreak(i),
).reduce((a, b) => a + b, 0);

export function formatMult(m: number): string {
  return `${Number.isInteger(m) ? m.toFixed(0) : m.toFixed(1)}x`;
}

/** Delay between "next riddle" and the clock starting, so the clue can land first. */
export const ROUND_INTRO_MS = 700;
/** Revive animation length — the next round's clock starts after the frog is back on its pad. */
export const REVIVE_ANIM_MS = 2200;
