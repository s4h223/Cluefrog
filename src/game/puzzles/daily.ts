import { RIDDLES, RIDDLES_BY_ID } from './library';
import type { Riddle, Tier } from './types';
import { MONTH_ONE_SCHEDULE } from './month1';
import { ROUNDS_PER_DAY } from '../constants';
import { dateKeyFromLocal, daysBetweenKeys } from '../time';

/** Puzzle #001 is served on this local calendar date. */
export const EPOCH_DATE_KEY = '2026-12-06';

/**
 * Hand-curated days. Keyed by puzzle number; each entry lists six riddle ids
 * in play order. #001 is the launch set and #002 to #031 come from month1.ts.
 * Anything not listed here falls back to the tier rotation of the remaining riddles.
 */
export const DAILY_OVERRIDES: Record<number, string[]> = {
  1: ['screenshot', 'autocorrect', 'qr-code', 'read-receipt', 'captcha', 'digital-footprint'],
  ...MONTH_ONE_SCHEDULE,
};

export function puzzleNumberForDateKey(key: string): number {
  return Math.max(1, daysBetweenKeys(EPOCH_DATE_KEY, key) + 1);
}

export function todayPuzzleNumber(now = new Date()): number {
  return puzzleNumberForDateKey(dateKeyFromLocal(now));
}

/** Small, stable PRNG (mulberry32): identical output on every device. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  const rand = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const overrideIds = new Set(Object.values(DAILY_OVERRIDES).flat());

/** Per-tier rotation, built once. Override-only riddles are kept out of the rotation. */
const ROTATION: Record<Tier, string[]> = (() => {
  const tiers: Tier[] = [1, 2, 3, 4, 5, 6];
  const rot = {} as Record<Tier, string[]>;
  for (const t of tiers) {
    const ids = RIDDLES.filter((r) => r.tier === t && !overrideIds.has(r.id))
      .map((r) => r.id)
      .sort();
    rot[t] = seededShuffle(ids, hashString(`cluefrog-tier-${t}`));
  }
  return rot;
})();

export function riddleIdsForPuzzle(puzzleNumber: number): string[] {
  const override = DAILY_OVERRIDES[puzzleNumber];
  if (override && override.length === ROUNDS_PER_DAY && override.every((id) => RIDDLES_BY_ID[id])) {
    return override.slice();
  }
  const idx = puzzleNumber - 1;
  return ([1, 2, 3, 4, 5, 6] as Tier[]).map((t) => {
    const list = ROTATION[t];
    return list[idx % list.length];
  });
}

export function riddlesForPuzzle(puzzleNumber: number): Riddle[] {
  return riddleIdsForPuzzle(puzzleNumber).map((id) => RIDDLES_BY_ID[id]);
}

/** Random practice set: one per tier, never including today's daily riddles. */
export function practiceRiddleIds(exclude: string[], rand: () => number = Math.random): string[] {
  const ex = new Set(exclude);
  return ([1, 2, 3, 4, 5, 6] as Tier[]).map((t) => {
    const pool = RIDDLES.filter((r) => r.tier === t && !ex.has(r.id));
    const fallback = RIDDLES.filter((r) => r.tier === t);
    const from = pool.length ? pool : fallback;
    return from[Math.floor(rand() * from.length)].id;
  });
}
