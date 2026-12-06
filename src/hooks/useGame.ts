import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { CLUES_PER_ROUND, ROUND_MS, URGENT_SECONDS, leapBase, multiplierForStreak } from '../game/constants';
import { practiceRiddleIds, riddleIdsForPuzzle, todayPuzzleNumber } from '../game/puzzles/daily';
import {
  createRun,
  endRun,
  finishLeap,
  isFinalRound,
  isPerfect,
  lastRecord,
  nextRound,
  potential,
  reconcile,
  revealClue,
  startRun,
  submitAnswer,
  timeLeftMs,
  type Mode,
  type RunState,
} from '../game/run';
import {
  computeStats,
  evaluateAchievements,
  loadHistory,
  loadProfile,
  loadRun,
  resultFromRun,
  saveHistory,
  saveProfile,
  saveRun,
  type History,
  type Profile,
} from '../game/storage';
import { dateKeyFromLocal } from '../game/time';
import type { PondEngine } from '../render/pond';

export interface Toast {
  id: number;
  kind: 'achievement' | 'info' | 'warn';
  title: string;
  body?: string;
}

function freshDaily(now = new Date()): RunState {
  const n = todayPuzzleNumber(now);
  return createRun('daily', n, dateKeyFromLocal(now), riddleIdsForPuzzle(n));
}

function freshPractice(now = new Date()): RunState {
  const n = todayPuzzleNumber(now);
  return createRun('practice', n, dateKeyFromLocal(now), practiceRiddleIds(riddleIdsForPuzzle(n)));
}

export function useGame(engineRef: React.RefObject<PondEngine | null>) {
  const [history, setHistory] = useState<History>(() => loadHistory());
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mode, setMode] = useState<Mode>('daily');
  const [animating, setAnimating] = useState(false);
  const [newUnlocks, setNewUnlocks] = useState<string[]>([]);
  const toastId = useRef(1);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = toastId.current++;
    setToasts((ts) => [...ts, { ...t, id }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), t.kind === 'achievement' ? 4200 : 2600);
  }, []);

  // ── Initial load: restore runs, roll over stale dailies, settle interrupted states ──
  const [runs, setRuns] = useState<{ daily: RunState; practice: RunState }>(() => {
    const now = Date.now();
    const today = todayPuzzleNumber();
    let daily = loadRun('daily');
    if (!daily || daily.puzzleNumber !== today) {
      if (daily && daily.phase !== 'ready' && !daily.recorded) {
        // A run from a previous day was left unfinished: close it out so it counts as played.
        const closed = daily.phase === 'over' ? daily : endRun(reconcile(daily, now).run, now);
        const h = loadHistory();
        if (!h[closed.puzzleNumber]) {
          h[closed.puzzleNumber] = resultFromRun(closed);
          saveHistory(h);
        }
      }
      daily = freshDaily();
    } else {
      daily = reconcile(daily, now).run;
    }
    let practice = loadRun('practice');
    if (!practice) practice = freshPractice();
    else {
      practice = reconcile(practice, now).run;
      if (practice.phase === 'leaping') practice = finishLeap(practice);
    }
    return { daily, practice };
  });

  const run = runs[mode];
  const runRef = useRef(runs);
  runRef.current = runs;

  const commit = useCallback((next: RunState) => {
    saveRun(next);
    setRuns((r) => {
      const updated = { ...r, [next.mode]: next };
      runRef.current = updated;
      return updated;
    });
  }, []);

  const current = useCallback(() => runRef.current[mode], [mode]);

  // ── Clock ──
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), run.phase === 'playing' ? 100 : 1000);
    return () => clearInterval(id);
  }, [run.phase]);

  // While the leap animation plays, show the round as it was when the answer locked in.
  const leapRec = run.phase === 'leaping' ? lastRecord(run) : undefined;
  const timeLeft = leapRec ? Math.max(0, ROUND_MS - leapRec.timeMs) : timeLeftMs(run, now);
  const secsLeft = Math.ceil(timeLeft / 1000);
  const urgent = (run.phase === 'playing' || run.phase === 'leaping') && secsLeft <= URGENT_SECONDS;

  // tick sound in the final seconds
  const lastTick = useRef(-1);
  useEffect(() => {
    if (run.phase !== 'playing') return;
    if (secsLeft !== lastTick.current) {
      lastTick.current = secsLeft;
      if (secsLeft <= URGENT_SECONDS && secsLeft > 0 && timeLeft < ROUND_MS) sfx.tick(secsLeft <= 3);
    }
  }, [secsLeft, run.phase, timeLeft]);

  // ── Finalising a daily run: history, streak, achievements ──
  const finalize = useCallback(
    (r: RunState) => {
      if (r.mode !== 'daily' || r.recorded) return r;
      const h = { ...loadHistory() };
      h[r.puzzleNumber] = resultFromRun(r);
      saveHistory(h);
      setHistory(h);
      const p = loadProfile();
      const unlocked = evaluateAchievements(r, h, p);
      if (unlocked.length) {
        const updated = { ...p, unlocked: { ...p.unlocked } };
        for (const id of unlocked) updated.unlocked[id] = r.dateKey;
        saveProfile(updated);
        setProfile(updated);
        setNewUnlocks(unlocked);
      } else setNewUnlocks([]);
      return { ...r, recorded: true };
    },
    [],
  );

  // ── Animations ──
  const playOutcome = useCallback(
    async (r: RunState) => {
      const rec = lastRecord(r);
      const eng = engineRef.current;
      if (!rec) return;
      setAnimating(true);
      if (eng) {
        if (rec.correct) await eng.leap(rec.fromM, rec.toM, { perfect: isPerfect(rec), mult: rec.multiplier });
        else await eng.stay(rec.fromM, rec.fromM + rec.base * rec.multiplier);
      }
      setAnimating(false);
      const latest = runRef.current[r.mode];
      if (latest.phase === 'leaping') commit(finishLeap(latest));
    },
    [commit, engineRef],
  );

  // If we restored a run whose clock expired while away, play the "no leap" beat now.
  const playedExpired = useRef(false);
  useEffect(() => {
    if (runRef.current.daily.phase !== 'leaping') return;
    const t = setTimeout(() => {
      if (playedExpired.current) return;
      playedExpired.current = true;
      const d = runRef.current.daily;
      saveRun(d);
      void playOutcome(d);
    }, 450);
    return () => clearTimeout(t);
  }, [playOutcome]);

  // ── Actions ──
  const start = useCallback(() => {
    sfx.unlock();
    sfx.click();
    commit(startRun(current(), Date.now()));
  }, [commit, current]);

  const reveal = useCallback(() => {
    const r = current();
    if (r.phase !== 'playing' || animating) return;
    const next = revealClue(r);
    if (next !== r) {
      sfx.reveal(next.cluesRevealed);
      commit(next);
    }
  }, [animating, commit, current]);

  /** Bumps on every rejected guess so the input can shake; `repeat` = already tried that. */
  const [feedback, setFeedback] = useState<{ n: number; kind: 'wrong' | 'repeat' }>({ n: 0, kind: 'wrong' });

  /** Returns true when the guess ended the round (so the input can clear). */
  const submit = useCallback(
    (guess: string | null): boolean => {
      const r = current();
      if (r.phase !== 'playing' || animating) return false;
      if (guess != null && !guess.trim()) return false;
      sfx.unlock();
      const { run: next, result } = submitAnswer(r, guess, Date.now());
      if (result === 'wrong' || result === 'repeat') {
        if (result === 'wrong') commit(next);
        sfx.wrong();
        engineRef.current?.flinch();
        setFeedback((f) => ({ n: f.n + 1, kind: result }));
        return false;
      }
      if (next === r) return false;
      commit(next);
      void playOutcome(next);
      return true;
    },
    [animating, commit, current, engineRef, playOutcome],
  );

  // timeout watcher
  useEffect(() => {
    if (run.phase === 'playing' && run.roundStartedAt != null && timeLeft <= 0 && !animating) submit(null);
  }, [run.phase, run.roundStartedAt, timeLeft, animating, submit]);

  const finish = useCallback(() => {
    const r = current();
    let next = endRun(r, Date.now());
    next = finalize(next);
    commit(next);
    const good = next.records.some((x) => x.correct);
    sfx.complete(good);
    if (good) engineRef.current?.celebrate();
  }, [commit, current, engineRef, finalize]);

  const advance = useCallback(() => {
    const r = current();
    if (r.phase !== 'summary') return;
    if (isFinalRound(r)) return finish();
    commit(nextRound(r, Date.now()));
  }, [commit, current, finish]);

  // No stop between riddles: once the frog has settled, roll straight on.
  useEffect(() => {
    if (run.phase !== 'summary' || animating) return;
    const t = setTimeout(advance, 350);
    return () => clearTimeout(t);
  }, [run.phase, run.round, animating, advance]);

  const newPractice = useCallback(() => {
    sfx.click();
    const fresh = freshPractice();
    commit(fresh);
    setMode('practice');
    setTimeout(() => engineRef.current?.snapCamera(), 0);
  }, [commit, engineRef]);

  const switchMode = useCallback(
    (m: Mode) => {
      if (animating) return;
      sfx.click();
      setMode(m);
      setTimeout(() => engineRef.current?.snapCamera(), 0);
    },
    [animating, engineRef],
  );

  const updateProfile = useCallback((p: Profile) => {
    saveProfile(p);
    setProfile(p);
  }, []);

  // ── Midnight rollover while the tab stays open ──
  useEffect(() => {
    const id = setInterval(() => {
      const today = todayPuzzleNumber();
      const d = runRef.current.daily;
      if (d.puzzleNumber !== today && (d.phase === 'ready' || d.phase === 'over')) {
        commit(freshDaily());
        pushToast({ kind: 'info', title: `Puzzle #${String(today).padStart(3, '0')} is live`, body: 'A fresh pond awaits.' });
      }
    }, 30_000);
    return () => clearInterval(id);
  }, [commit, pushToast]);

  const todayPuzzle = todayPuzzleNumber(new Date(now));
  const stats = useMemo(
    () => computeStats(history, todayPuzzle, dateKeyFromLocal(new Date(now))),
    [history, todayPuzzle],
  );

  const shownStreak = leapRec ? (leapRec.multiplier - 1) * 2 : run.streak;
  const potentialNow = leapRec ? leapRec.distance : potential(run);
  const wrongNow = run.wrongGuesses.length;
  const nextCost =
    run.cluesRevealed < CLUES_PER_ROUND
      ? (leapBase(run.cluesRevealed, wrongNow) - leapBase(run.cluesRevealed + 1, wrongNow)) * multiplierForStreak(run.streak)
      : 0;

  return {
    mode,
    run,
    daily: runs.daily,
    history,
    profile,
    stats,
    toasts,
    pushToast,
    now,
    timeLeft,
    secsLeft,
    urgent,
    animating,
    potential: potentialNow,
    shownStreak,
    nextCost,
    feedback,
    newUnlocks,
    clearUnlocks: () => setNewUnlocks([]),
    actions: { start, reveal, submit, newPractice, switchMode, updateProfile },
  };
}

export type Game = ReturnType<typeof useGame>;
