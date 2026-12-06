import {
  CLUES_PER_ROUND,
  REVIVES_PER_DAY,
  REVIVE_ANIM_MS,
  ROUNDS_PER_DAY,
  ROUND_INTRO_MS,
  ROUND_MS,
  baseDistance,
  multiplierForStreak,
} from './constants';
import { checkAnswer } from './answer';
import { RIDDLES_BY_ID } from './puzzles/library';

export type Mode = 'daily' | 'practice';

/**
 * ready    – title card, clock not started
 * playing  – a riddle is live and the clock is running
 * leaping  – the answer is locked; the jump/fall animation is playing (result already saved)
 * summary  – explanation card between rounds (clock stopped)
 * over     – run finished (all six rounds, or fell twice)
 */
export type Phase = 'ready' | 'playing' | 'leaping' | 'summary' | 'over';

export interface RoundRecord {
  riddleId: string;
  cluesUsed: number;
  correct: boolean;
  timedOut: boolean;
  guess: string;
  base: number;
  multiplier: number;
  /** Meters gained this round (0 on a fall). */
  distance: number;
  /** Distance before this round's leap. */
  fromM: number;
  /** Where the frog landed (or splashed down). */
  toM: number;
  timeMs: number;
  /** True if the player grabbed the buoy after this fall. */
  revived?: boolean;
}

export interface RunState {
  v: 1;
  mode: Mode;
  /** Daily puzzle number; for practice, the daily number the run was started on. */
  puzzleNumber: number;
  dateKey: string;
  riddleIds: string[];
  phase: Phase;
  round: number;
  cluesRevealed: number;
  /** Epoch ms when the current round's clock started (may be slightly in the future). */
  roundStartedAt: number | null;
  /** Consecutive successful leaps (drives the multiplier). */
  streak: number;
  distance: number;
  revivesLeft: number;
  revivesUsed: number;
  records: RoundRecord[];
  sunk: boolean;
  startedAt: number | null;
  finishedAt: number | null;
  /** Daily result has been written to history/stats. */
  recorded: boolean;
}

export function createRun(mode: Mode, puzzleNumber: number, dateKey: string, riddleIds: string[]): RunState {
  return {
    v: 1,
    mode,
    puzzleNumber,
    dateKey,
    riddleIds,
    phase: 'ready',
    round: 0,
    cluesRevealed: 1,
    roundStartedAt: null,
    streak: 0,
    distance: 0,
    revivesLeft: REVIVES_PER_DAY,
    revivesUsed: 0,
    records: [],
    sunk: false,
    startedAt: null,
    finishedAt: null,
    recorded: false,
  };
}

export function currentRiddle(run: RunState) {
  return RIDDLES_BY_ID[run.riddleIds[Math.min(run.round, run.riddleIds.length - 1)]];
}

export function currentMultiplier(run: RunState): number {
  return multiplierForStreak(run.streak);
}

export function potential(run: RunState): number {
  return baseDistance(run.cluesRevealed) * multiplierForStreak(run.streak);
}

export function timeLeftMs(run: RunState, now: number): number {
  if (run.phase !== 'playing' || run.roundStartedAt == null) return ROUND_MS;
  const elapsed = Math.max(0, now - run.roundStartedAt);
  return Math.max(0, ROUND_MS - elapsed);
}

export function startRun(run: RunState, now: number): RunState {
  if (run.phase !== 'ready') return run;
  return {
    ...run,
    phase: 'playing',
    round: 0,
    cluesRevealed: 1,
    roundStartedAt: now + ROUND_INTRO_MS,
    startedAt: now,
  };
}

export function revealClue(run: RunState): RunState {
  if (run.phase !== 'playing' || run.cluesRevealed >= CLUES_PER_ROUND) return run;
  return { ...run, cluesRevealed: run.cluesRevealed + 1 };
}

/** Lock in a guess (or a timeout when guess is null). The result is saved before any animation. */
export function submitAnswer(run: RunState, guess: string | null, now: number): RunState {
  if (run.phase !== 'playing') return run;
  const riddle = currentRiddle(run);
  const timedOut = guess == null;
  const correct = !timedOut && checkAnswer(riddle, guess) !== 'none';
  const base = baseDistance(run.cluesRevealed);
  const multiplier = multiplierForStreak(run.streak);
  const gained = correct ? base * multiplier : 0;
  const elapsed = run.roundStartedAt == null ? 0 : Math.min(ROUND_MS, Math.max(0, now - run.roundStartedAt));
  // A failed leap splashes down short of where the pad would have been.
  const fallReach = timedOut ? Math.max(1.5, base * 0.25) : Math.max(2, base * multiplier * 0.8);
  const record: RoundRecord = {
    riddleId: riddle.id,
    cluesUsed: run.cluesRevealed,
    correct,
    timedOut,
    guess: guess ?? '',
    base,
    multiplier,
    distance: gained,
    fromM: run.distance,
    toM: correct ? run.distance + gained : run.distance + fallReach,
    timeMs: timedOut ? ROUND_MS : elapsed,
  };
  return {
    ...run,
    phase: 'leaping',
    records: [...run.records, record],
    distance: run.distance + gained,
    streak: correct ? run.streak + 1 : run.streak,
    roundStartedAt: null,
  };
}

export function finishLeap(run: RunState): RunState {
  if (run.phase !== 'leaping') return run;
  return { ...run, phase: 'summary' };
}

export function lastRecord(run: RunState): RoundRecord | undefined {
  return run.records[run.records.length - 1];
}

export function isFinalRound(run: RunState): boolean {
  return run.round >= ROUNDS_PER_DAY - 1;
}

/** What the summary card should offer. */
export function summaryAction(run: RunState): 'next' | 'revive' | 'results' {
  const rec = lastRecord(run);
  if (!rec) return 'next';
  if (isFinalRound(run)) return 'results';
  if (rec.correct) return 'next';
  return run.revivesLeft > 0 ? 'revive' : 'results';
}

export function nextRound(run: RunState, now: number): RunState {
  if (run.phase !== 'summary') return run;
  const rec = lastRecord(run);
  if (!rec?.correct || isFinalRound(run)) return endRun(run, now);
  return {
    ...run,
    phase: 'playing',
    round: run.round + 1,
    cluesRevealed: 1,
    roundStartedAt: now + ROUND_INTRO_MS,
  };
}

export function applyRevive(run: RunState, now: number): RunState {
  if (run.phase !== 'summary' || run.revivesLeft <= 0 || isFinalRound(run)) return run;
  const rec = lastRecord(run);
  if (!rec || rec.correct) return run;
  const records = run.records.slice();
  records[records.length - 1] = { ...rec, revived: true };
  return {
    ...run,
    records,
    revivesLeft: run.revivesLeft - 1,
    revivesUsed: run.revivesUsed + 1,
    streak: 0,
    phase: 'playing',
    round: run.round + 1,
    cluesRevealed: 1,
    roundStartedAt: now + REVIVE_ANIM_MS,
  };
}

export function endRun(run: RunState, now: number): RunState {
  if (run.phase === 'over') return run;
  const rec = lastRecord(run);
  const sunk = !!rec && !rec.correct && !isFinalRound(run);
  return { ...run, phase: 'over', sunk, finishedAt: now };
}

/**
 * Repair a saved run after a reload: an interrupted animation resolves to its
 * summary, and a clock that ran out while the tab was closed counts as a timeout.
 */
export function reconcile(run: RunState, now: number): { run: RunState; expired: boolean } {
  if (run.phase === 'leaping') return { run: { ...run, phase: 'summary' }, expired: false };
  if (run.phase === 'playing' && timeLeftMs(run, now) <= 0) {
    return { run: submitAnswer(run, null, now), expired: true };
  }
  return { run, expired: false };
}

// ── Derived stats for a finished run ────────────────────────────────────────

export function runSummary(run: RunState) {
  const solved = run.records.filter((r) => r.correct).length;
  const perfect = run.records.filter((r) => r.correct && r.cluesUsed === 1).length;
  const peak = run.records.reduce((m, r) => (r.correct ? Math.max(m, r.multiplier) : m), 0);
  const timeMs = run.records.reduce((a, r) => a + r.timeMs, 0);
  return {
    distance: run.distance,
    solved,
    perfect,
    peak: peak || 0,
    timeMs,
    revivesUsed: run.revivesUsed,
    falls: run.records.filter((r) => !r.correct).length,
    rounds: run.records.length,
    completedAll: run.records.length === ROUNDS_PER_DAY && !run.sunk,
  };
}

export type Tile = 'perfect' | 'solved' | 'fell' | 'unplayed';

export function runTiles(run: { records: RoundRecord[] }): Tile[] {
  return Array.from({ length: ROUNDS_PER_DAY }, (_, i) => {
    const r = run.records[i];
    if (!r) return 'unplayed';
    if (!r.correct) return 'fell';
    return r.cluesUsed === 1 ? 'perfect' : 'solved';
  });
}
