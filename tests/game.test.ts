import { describe, expect, it } from 'vitest';
import { MAX_DAILY_DISTANCE, potentialDistance } from '../src/game/constants';
import { checkAnswer, normalize } from '../src/game/answer';
import { RIDDLES, RIDDLES_BY_ID } from '../src/game/puzzles/library';
import { riddleIdsForPuzzle, puzzleNumberForDateKey, practiceRiddleIds } from '../src/game/puzzles/daily';
import { applyRevive, createRun, finishLeap, nextRound, reconcile, revealClue, startRun, submitAnswer, summaryAction } from '../src/game/run';
import { parseShareText, shareText } from '../src/game/share';

describe('scoring', () => {
  it('max distance is 135m', () => expect(MAX_DAILY_DISTANCE).toBe(135));
  it('potential uses base × multiplier', () => {
    expect(potentialDistance(1, 0)).toBe(10);
    expect(potentialDistance(2, 1)).toBe(12);
    expect(potentialDistance(5, 5)).toBe(7);
  });
});

describe('library', () => {
  it('every riddle has five clues and unique ids', () => {
    const ids = new Set<string>();
    for (const r of RIDDLES) {
      expect(r.clues).toHaveLength(5);
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(checkAnswer(r, r.answer)).toBe('exact');
      for (const a of r.accept ?? []) expect(checkAnswer(r, a), `${r.id}:${a}`).not.toBe('none');
      for (const a of r.reject ?? []) expect(checkAnswer(r, a), `${r.id}:${a}`).toBe('none');
    }
  });
  it('has at least six riddles in every tier', () => {
    for (let t = 1; t <= 6; t++) expect(RIDDLES.filter((r) => r.tier === t).length).toBeGreaterThanOrEqual(6);
  });
});

describe('answers', () => {
  const r = (id: string) => RIDDLES_BY_ID[id];
  it('normalizes formatting', () => {
    expect(normalize("  It's a SCREEN-SHOT! ")).toBe('screen shot');
    expect(checkAnswer(r('screenshot'), 'screen-shot')).toBe('exact');
    expect(checkAnswer(r('qr-code'), 'Q.R. code')).toBe('exact');
    expect(checkAnswer(r('read-receipt'), 'read receipts')).toBe('exact');
    expect(checkAnswer(r('wifi'), 'WI-FI')).toBe('exact');
    expect(checkAnswer(r('letter-e'), 'E')).toBe('exact');
    expect(checkAnswer(r('moon'), 'the moon')).toBe('exact');
  });
  it('forgives small typos on longer words', () => {
    expect(checkAnswer(r('autocorrect'), 'autocorect')).toBe('fuzzy');
    expect(checkAnswer(r('digital-footprint'), 'digital footprnt')).toBe('fuzzy');
    expect(checkAnswer(r('umbrella'), 'umbrela')).toBe('fuzzy');
  });
  it('does not accept different words', () => {
    expect(checkAnswer(r('seven'), 'even')).toBe('none');
    expect(checkAnswer(r('match'), 'watch')).toBe('none');
    expect(checkAnswer(r('candle'), 'handle')).toBe('none');
    expect(checkAnswer(r('captcha'), 'password')).toBe('none');
    expect(checkAnswer(r('screenshot'), '')).toBe('none');
  });
});

describe('daily', () => {
  it('puzzle #1 is the launch set', () => {
    expect(puzzleNumberForDateKey('2026-12-06')).toBe(1);
    expect(riddleIdsForPuzzle(1)).toEqual(['screenshot', 'autocorrect', 'qr-code', 'read-receipt', 'captcha', 'digital-footprint']);
  });
  it('is deterministic and tiered', () => {
    for (let n = 2; n < 40; n++) {
      const a = riddleIdsForPuzzle(n);
      expect(a).toEqual(riddleIdsForPuzzle(n));
      expect(a.map((id) => RIDDLES_BY_ID[id].tier)).toEqual([1, 2, 3, 4, 5, 6]);
    }
  });
  it('practice never serves today\'s riddles', () => {
    const today = riddleIdsForPuzzle(1);
    for (let i = 0; i < 50; i++) practiceRiddleIds(today).forEach((id) => expect(today).not.toContain(id));
  });
});

describe('run flow', () => {
  const ids = riddleIdsForPuzzle(1);
  const answers = ids.map((id) => RIDDLES_BY_ID[id].answer);
  it('perfect run scores 135', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    for (let i = 0; i < 6; i++) {
      run = submitAnswer(run, answers[i], 1000 + i);
      run = finishLeap(run);
      run = nextRound(run, 2000 + i);
    }
    expect(run.phase).toBe('over');
    expect(run.distance).toBe(135);
    expect(run.sunk).toBe(false);
  });
  it('revive resets momentum and second fall ends the run', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    run = finishLeap(submitAnswer(run, answers[0], 1));
    run = nextRound(run, 2);
    run = revealClue(run);
    run = finishLeap(submitAnswer(run, answers[1], 3)); // 8 × 1.5 = 12
    expect(run.distance).toBe(22);
    run = nextRound(run, 4);
    run = finishLeap(submitAnswer(run, 'nope', 5));
    expect(summaryAction(run)).toBe('revive');
    run = applyRevive(run, 6);
    expect(run.streak).toBe(0);
    expect(run.distance).toBe(22);
    run = finishLeap(submitAnswer(run, 'wrong', 7));
    expect(summaryAction(run)).toBe('results');
    run = nextRound(run, 8);
    expect(run.phase).toBe('over');
    expect(run.sunk).toBe(true);
  });
  it('expired clock on reload counts as a timeout', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    const { run: r2, expired } = reconcile(run, 10 * 60 * 1000);
    expect(expired).toBe(true);
    expect(r2.records[0].timedOut).toBe(true);
    run = r2;
  });
});

describe('share', () => {
  it('round-trips', () => {
    const t = shareText({ puzzle: 1, distance: 112, tiles: ['solved', 'perfect', 'solved', 'solved', 'fell', 'perfect'], peak: 3, perfect: 3 });
    expect(t).toContain('🐸 CLUEFROG #001');
    expect(t).toContain('Distance: 112m / 135m');
    expect(t).toContain('🟢 🟡 🟢 🟢 💦 🟡');
    expect(t).toContain('Peak momentum: 3x');
    const p = parseShareText(t)!;
    expect(p.distance).toBe(112);
    expect(p.tiles).toHaveLength(6);
  });
});
