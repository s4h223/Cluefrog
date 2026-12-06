import { ROUNDS_PER_DAY } from './constants';
import type { RunState, Tile } from './run';
import { runSummary, runTiles } from './run';
import { ACHIEVEMENTS } from './achievements';
import { isoWeekKey, addDaysToKey } from './time';

const NS = 'cluefrog:v1:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — the game still plays, it just won't persist */
  }
}

// ── Runs ────────────────────────────────────────────────────────────────────

export function loadRun(mode: 'daily' | 'practice'): RunState | null {
  const r = read<RunState | null>(`run:${mode}`, null);
  return r && r.v === 2 ? r : null;
}

export function saveRun(run: RunState) {
  write(`run:${run.mode}`, run);
}

// ── Settings ────────────────────────────────────────────────────────────────

export type MotionPref = 'system' | 'reduce' | 'full';

export interface Settings {
  muted: boolean;
  motion: MotionPref;
  seenHelp: boolean;
}

const DEFAULT_SETTINGS: Settings = { muted: false, motion: 'system', seenHelp: false };

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>('settings', {}) };
}

export function saveSettings(s: Settings) {
  write('settings', s);
}

// ── Profile (identity, cosmetics, unlocks) ─────────────────────────────────

export interface Profile {
  skin: string;
  unlocked: Record<string, string>; // achievement id → date key unlocked
  practiceSolved: number;
}

export function loadProfile(): Profile {
  const p = read<Partial<Profile>>('profile', {});
  return {
    skin: p.skin ?? 'classic',
    unlocked: p.unlocked ?? {},
    practiceSolved: p.practiceSolved ?? 0,
  };
}

export function saveProfile(p: Profile) {
  write('profile', p);
}

// ── Daily history & stats ──────────────────────────────────────────────────

export interface DailyResult {
  puzzle: number;
  dateKey: string;
  distance: number;
  solved: number;
  perfect: number;
  peak: number;
  /** Total wrong guesses across the run. */
  wrong: number;
  timeMs: number;
  tiles: Tile[];
  clues: number[]; // clues used per round (0 = missed)
}

export type History = Record<number, DailyResult>;

const LEGACY_TILE: Record<string, Tile> = { fell: 'missed', unplayed: 'missed' };

export function loadHistory(): History {
  const h = read<History>('history', {});
  // Older saves used fall/revive rules; fold their tiles into the current set.
  for (const r of Object.values(h)) {
    r.tiles = r.tiles.map((t) => LEGACY_TILE[t] ?? t);
    r.wrong ??= 0;
  }
  return h;
}

export function saveHistory(h: History) {
  write('history', h);
}

export function resultFromRun(run: RunState): DailyResult {
  const s = runSummary(run);
  return {
    puzzle: run.puzzleNumber,
    dateKey: run.dateKey,
    distance: s.distance,
    solved: s.solved,
    perfect: s.perfect,
    peak: s.peak,
    wrong: s.wrong,
    timeMs: s.timeMs,
    tiles: runTiles(run),
    clues: Array.from({ length: ROUNDS_PER_DAY }, (_, i) => {
      const r = run.records[i];
      return r && r.correct ? r.cluesUsed : 0;
    }),
  };
}

export interface Stats {
  played: number;
  currentStreak: number;
  maxStreak: number;
  best: number;
  bestPuzzle: number | null;
  average: number;
  total: number;
  perfectTotal: number;
  untouchedRuns: number;
  /** Solved riddles by clues used (index 0 = 1 clue) plus missed riddles at index 5. */
  distribution: number[];
  weekKey: string;
  weekDistance: number;
  weekDays: { dateKey: string; distance: number | null }[];
}

/** Consecutive days played ending today (or yesterday if today isn't played yet). */
export function streakFrom(history: History, todayPuzzle: number): number {
  let n = history[todayPuzzle] ? todayPuzzle : todayPuzzle - 1;
  let streak = 0;
  while (n >= 1 && history[n]) {
    streak++;
    n--;
  }
  return streak;
}

function maxStreakOf(history: History): number {
  const nums = Object.keys(history).map(Number).sort((a, b) => a - b);
  let best = 0;
  let cur = 0;
  let prev = -10;
  for (const n of nums) {
    cur = n === prev + 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = n;
  }
  return best;
}

export function computeStats(history: History, todayPuzzle: number, todayKey: string): Stats {
  const results = Object.values(history);
  const distribution = [0, 0, 0, 0, 0, 0];
  for (const r of results) {
    for (let i = 0; i < r.tiles.length; i++) {
      if (r.tiles[i] === 'missed') distribution[5]++;
      else if (r.clues[i] > 0) distribution[r.clues[i] - 1]++;
    }
  }
  let best = 0;
  let bestPuzzle: number | null = null;
  for (const r of results) {
    if (bestPuzzle === null || r.distance > best) {
      best = r.distance;
      bestPuzzle = r.puzzle;
    }
  }
  const total = results.reduce((a, r) => a + r.distance, 0);
  const weekKey = isoWeekKey(todayKey);
  // Monday of this week
  const [y, m, d] = todayKey.split('-').map(Number);
  const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  const monday = addDaysToKey(todayKey, -dow);
  const byKey = new Map(results.map((r) => [r.dateKey, r]));
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const k = addDaysToKey(monday, i);
    const r = byKey.get(k);
    return { dateKey: k, distance: r ? r.distance : null };
  });
  const weekDistance = weekDays.reduce((a, w) => a + (w.distance ?? 0), 0);
  return {
    played: results.length,
    currentStreak: streakFrom(history, todayPuzzle),
    maxStreak: maxStreakOf(history),
    best,
    bestPuzzle,
    average: results.length ? Math.round(total / results.length) : 0,
    total,
    perfectTotal: results.reduce((a, r) => a + r.perfect, 0),
    untouchedRuns: results.filter((r) => r.solved === ROUNDS_PER_DAY).length,
    distribution,
    weekKey,
    weekDistance,
    weekDays,
  };
}

/** Achievements earned by a finished daily run. Returns ids not already unlocked. */
export function evaluateAchievements(
  run: RunState,
  history: History,
  profile: Profile,
): string[] {
  const s = runSummary(run);
  const earned = new Set<string>();
  earned.add('first-splash');
  if (s.perfect > 0) earned.add('golden-leap');
  if (s.solved === ROUNDS_PER_DAY && s.wrong === 0) earned.add('untouchable');
  if (run.records.some((r) => r.correct && r.multiplier >= 3.5)) earned.add('max-momentum');
  if (s.distance >= 100) earned.add('centurion');
  if (s.distance >= 135) earned.add('pond-legend');
  if (run.records.some((r) => r.correct && r.wrong >= 3)) earned.add('comeback-kid');
  if (streakFrom(history, run.puzzleNumber) >= 7) earned.add('seven-seas');
  return ACHIEVEMENTS.map((a) => a.id).filter((id) => earned.has(id) && !profile.unlocked[id]);
}

export function clearAllData() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(NS)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
