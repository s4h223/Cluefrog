import {
  CLUES_PER_ROUND,
  ROUNDS_PER_DAY,
  ROUND_INTRO_MS,
  ROUND_MS,
  leapBase,
  multiplierForStreak,
} from './constants';
import { checkAnswer, compact } from './answer';
import { RIDDLES_BY_ID } from './puzzles/library';

export type Mode = 'daily' | 'practice';

/**
 * ready    – title card, clock not started
 * playing  – a riddle is live: keep guessing until it's right or the clock runs out
 * leaping  – the round is decided; the leap (or "no leap") animation is playing
 * summary  – answer + explanation between rounds (clock stopped)
 * over     – all six riddles done
 */
export type Phase = 'ready' | 'playing' | 'leaping' | 'summary' | 'over';

export interface RoundRecord {
  riddleId: string;
  cluesUsed: number;
  /** False only when the clock ran out. */
  correct: boolean;
  /** Wrong guesses made before the answer (or before time ran out). */
  wrong: number;
  guess: string;
  base: number;
  multiplier: number;
  /** Meters gained this round (0 when time ran out). */
  distance: number;
  fromM: number;
  toM: number;
  timeMs: number;
}

export interface RunState {
  v: 2;
  mode: Mode;
  puzzleNumber: number;
  dateKey: string;
  riddleIds: string[];
  phase: Phase;
  round: number;
  cluesRevealed: number;
  /** Wrong guesses in the current round, as typed. */
  wrongGuesses: string[];
  roundStartedAt: number | null;
  /** Consecutive solved riddles (drives the multiplier). */
  streak: number;
  distance: number;
  records: RoundRecord[];
  startedAt: number | null;
  finishedAt: number | null;
  recorded: boolean;
}

export function createRun(mode: Mode, puzzleNumber: number, dateKey: string, riddleIds: string[]): RunState {
  return {
    v: 2,
    mode,
    puzzleNumber,
    dateKey,
    riddleIds,
    phase: 'ready',
    round: 0,
    cluesRevealed: 1,
    wrongGuesses: [],
    roundStartedAt: null,
    streak: 0,
    distance: 0,
    records: [],
    startedAt: null,
    finishedAt: null,
    recorded: false,
  };
}

export function currentRiddle(run: RunState) {
  return RIDDLES_BY_ID[run.riddleIds[Math.min(run.round, run.riddleIds.length - 1)]];
}

export function potential(run: RunState): number {
  return leapBase(run.cluesRevealed, run.wrongGuesses.length) * multiplierForStreak(run.streak);
}

export function timeLeftMs(run: RunState, now: number): number {
  if (run.phase !== 'playing' || run.roundStartedAt == null) return ROUND_MS;
  return Math.max(0, ROUND_MS - Math.max(0, now - run.roundStartedAt));
}

export function startRun(run: RunState, now: number): RunState {
  if (run.phase !== 'ready') return run;
  return { ...run, phase: 'playing', round: 0, cluesRevealed: 1, wrongGuesses: [], roundStartedAt: now + ROUND_INTRO_MS, startedAt: now };
}

export function revealClue(run: RunState): RunState {
  if (run.phase !== 'playing' || run.cluesRevealed >= CLUES_PER_ROUND) return run;
  return { ...run, cluesRevealed: run.cluesRevealed + 1 };
}

export type GuessResult = 'correct' | 'wrong' | 'repeat' | 'ignored';

/**
 * Submit a guess. A wrong guess keeps the round going and shrinks the leap;
 * repeating an earlier wrong guess costs nothing. `null` means the clock ran out.
 */
export function submitAnswer(run: RunState, guess: string | null, now: number): { run: RunState; result: GuessResult } {
  if (run.phase !== 'playing') return { run, result: 'ignored' };
  const riddle = currentRiddle(run);
  const timedOut = guess == null;
  if (!timedOut) {
    if (!guess.trim()) return { run, result: 'ignored' };
    if (checkAnswer(riddle, guess) === 'none') {
      const key = compact(guess);
      if (run.wrongGuesses.some((g) => compact(g) === key)) return { run, result: 'repeat' };
      return { run: { ...run, wrongGuesses: [...run.wrongGuesses, guess.trim()] }, result: 'wrong' };
    }
  }
  const correct = !timedOut;
  const base = leapBase(run.cluesRevealed, run.wrongGuesses.length);
  const multiplier = multiplierForStreak(run.streak);
  const gained = correct ? base * multiplier : 0;
  const elapsed = run.roundStartedAt == null ? 0 : Math.min(ROUND_MS, Math.max(0, now - run.roundStartedAt));
  const record: RoundRecord = {
    riddleId: riddle.id,
    cluesUsed: run.cluesRevealed,
    correct,
    wrong: run.wrongGuesses.length,
    guess: guess ?? '',
    base,
    multiplier,
    distance: gained,
    fromM: run.distance,
    toM: run.distance + gained,
    timeMs: timedOut ? ROUND_MS : elapsed,
  };
  return {
    run: {
      ...run,
      phase: 'leaping',
      records: [...run.records, record],
      distance: run.distance + gained,
      streak: correct ? run.streak + 1 : 0,
      roundStartedAt: null,
    },
    result: correct ? 'correct' : 'ignored',
  };
}

export function finishLeap(run: RunState): RunState {
  return run.phase === 'leaping' ? { ...run, phase: 'summary' } : run;
}

export function lastRecord(run: RunState): RoundRecord | undefined {
  return run.records[run.records.length - 1];
}

export function isFinalRound(run: RunState): boolean {
  return run.round >= ROUNDS_PER_DAY - 1;
}

export function nextRound(run: RunState, now: number): RunState {
  if (run.phase !== 'summary') return run;
  if (isFinalRound(run)) return endRun(run, now);
  return { ...run, phase: 'playing', round: run.round + 1, cluesRevealed: 1, wrongGuesses: [], roundStartedAt: now + ROUND_INTRO_MS };
}

export function endRun(run: RunState, now: number): RunState {
  return run.phase === 'over' ? run : { ...run, phase: 'over', finishedAt: now };
}

/** After a reload: a half-played animation resolves; a clock that ran out while away counts as no leap. */
export function reconcile(run: RunState, now: number): { run: RunState; expired: boolean } {
  if (run.phase === 'leaping') return { run: { ...run, phase: 'summary' }, expired: false };
  if (run.phase === 'playing' && timeLeftMs(run, now) <= 0) {
    return { run: submitAnswer(run, null, now).run, expired: true };
  }
  return { run, expired: false };
}

export function runSummary(run: RunState) {
  const solved = run.records.filter((r) => r.correct).length;
  const perfect = run.records.filter(isPerfect).length;
  const peak = run.records.reduce((m, r) => (r.correct ? Math.max(m, r.multiplier) : m), 0);
  return {
    distance: run.distance,
    solved,
    perfect,
    peak,
    timeMs: run.records.reduce((a, r) => a + r.timeMs, 0),
    wrong: run.records.reduce((a, r) => a + r.wrong, 0),
    rounds: run.records.length,
  };
}

export function isPerfect(r: RoundRecord): boolean {
  return r.correct && r.cluesUsed === 1 && r.wrong === 0;
}

export type Tile = 'perfect' | 'solved' | 'missed';

export function runTiles(run: { records: RoundRecord[] }): Tile[] {
  return Array.from({ length: ROUNDS_PER_DAY }, (_, i) => {
    const r = run.records[i];
    if (!r || !r.correct) return 'missed';
    return isPerfect(r) ? 'perfect' : 'solved';
  });
}
