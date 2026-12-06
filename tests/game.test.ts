import { describe, expect, it } from 'vitest';
import { MAX_DAILY_DISTANCE, leapBase, potentialDistance } from '../src/game/constants';
import { checkAnswer, compact, normalize } from '../src/game/answer';
import { RIDDLES, RIDDLES_BY_ID } from '../src/game/puzzles/library';
import { riddleIdsForPuzzle, puzzleNumberForDateKey, practiceRiddleIds } from '../src/game/puzzles/daily';
import { createRun, finishLeap, nextRound, reconcile, revealClue, runTiles, startRun, submitAnswer, type RunState } from '../src/game/run';
import { shareText } from '../src/game/share';

describe('scoring', () => {
  it('max distance is 135m', () => expect(MAX_DAILY_DISTANCE).toBe(135));
  it('potential uses base × multiplier', () => {
    expect(potentialDistance(1, 0)).toBe(10);
    expect(potentialDistance(2, 1)).toBe(12);
    expect(potentialDistance(5, 5)).toBe(7);
  });
  it('each wrong guess costs 2m of base, never below 2m', () => {
    expect(leapBase(1, 0)).toBe(10);
    expect(leapBase(1, 1)).toBe(8);
    expect(leapBase(1, 3)).toBe(4);
    expect(leapBase(1, 9)).toBe(2);
    expect(leapBase(4, 1)).toBe(2);
    expect(potentialDistance(1, 2, 1)).toBe(16);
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
  it('no two riddles share an answer', () => {
    const seen = new Map<string, string>();
    for (const r of RIDDLES) {
      const k = compact(r.answer);
      expect(seen.get(k), `${r.id} duplicates ${seen.get(k)}`).toBeUndefined();
      seen.set(k, r.id);
    }
  });
  it('no clue gives the answer away word for word', () => {
    for (const r of RIDDLES) {
      const ans = normalize(r.answer);
      const re = new RegExp(`\\b${ans.replace(/ /g, '\\s+')}s?\\b`);
      r.clues.forEach((c, i) => expect(re.test(normalize(c)), `${r.id} clue ${i + 1}: ${c}`).toBe(false));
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
  it('days #001 to #031 are hand-scheduled with no repeats', () => {
    const used = new Set<string>();
    for (let n = 1; n <= 31; n++) {
      const ids = riddleIdsForPuzzle(n);
      expect(ids.map((id) => RIDDLES_BY_ID[id].tier)).toEqual([1, 2, 3, 4, 5, 6]);
      for (const id of ids) {
        expect(used.has(id), `#${n} repeats ${id}`).toBe(false);
        used.add(id);
      }
    }
    expect(used.size).toBe(186);
  });
  it('practice never serves today\'s riddles', () => {
    const today = riddleIdsForPuzzle(1);
    for (let i = 0; i < 50; i++) practiceRiddleIds(today).forEach((id) => expect(today).not.toContain(id));
  });
});

describe('run flow', () => {
  const ids = riddleIdsForPuzzle(1);
  const answers = ids.map((id) => RIDDLES_BY_ID[id].answer);
  const guess = (run: RunState, g: string | null, t: number) => submitAnswer(run, g, t).run;

  it('perfect run scores 135', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    for (let i = 0; i < 6; i++) {
      run = finishLeap(guess(run, answers[i], 1000 + i));
      run = nextRound(run, 2000 + i);
    }
    expect(run.phase).toBe('over');
    expect(run.distance).toBe(135);
    expect(runTiles(run)).toEqual(Array(6).fill('perfect'));
  });

  it('wrong guesses keep the round live and shrink the leap', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    const w1 = submitAnswer(run, 'banana', 1);
    expect(w1.result).toBe('wrong');
    expect(w1.run.phase).toBe('playing');
    run = w1.run;
    // the same wrong guess again is free
    const again = submitAnswer(run, ' BANANA! ', 2);
    expect(again.result).toBe('repeat');
    expect(again.run.wrongGuesses).toHaveLength(1);
    run = guess(run, 'apple', 3);
    expect(run.wrongGuesses).toHaveLength(2);
    const ok = submitAnswer(run, answers[0], 4);
    expect(ok.result).toBe('correct');
    run = finishLeap(ok.run);
    expect(run.distance).toBe(6); // 10 − 2×2
    expect(run.streak).toBe(1);
    expect(runTiles(run)[0]).toBe('solved'); // not perfect: had wrong guesses
    run = nextRound(run, 5);
    expect(run.wrongGuesses).toEqual([]);
  });

  it('timeout means no leap, momentum resets, and the game carries on', () => {
    let run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    run = finishLeap(guess(run, answers[0], 1));
    run = nextRound(run, 2);
    run = revealClue(run);
    run = finishLeap(guess(run, answers[1], 3)); // 8 × 1.5 = 12
    expect(run.distance).toBe(22);
    run = nextRound(run, 4);
    run = finishLeap(guess(run, null, 5));
    expect(run.distance).toBe(22);
    expect(run.streak).toBe(0);
    expect(run.phase).toBe('summary');
    for (let i = 3; i < 6; i++) {
      run = nextRound(run, 10 + i);
      expect(run.phase).toBe('playing');
      run = finishLeap(guess(run, null, 20 + i));
    }
    run = nextRound(run, 99);
    expect(run.phase).toBe('over');
    expect(run.records).toHaveLength(6);
    expect(runTiles(run)).toEqual(['perfect', 'solved', 'missed', 'missed', 'missed', 'missed']);
  });

  it('expired clock on reload counts as no leap', () => {
    const run = startRun(createRun('daily', 1, '2026-12-06', ids), 0);
    const { run: r2, expired } = reconcile(run, 10 * 60 * 1000);
    expect(expired).toBe(true);
    expect(r2.records[0].correct).toBe(false);
    expect(r2.records[0].distance).toBe(0);
  });
});

describe('share', () => {
  it('formats spoiler-free text', () => {
    const t = shareText({ puzzle: 1, distance: 112, tiles: ['solved', 'perfect', 'solved', 'solved', 'missed', 'perfect'], peak: 3, perfect: 2 });
    expect(t).toContain('🐸 CLUEFROG #001');
    expect(t).toContain('Distance: 112m / 135m');
    expect(t).toContain('🟢 🟡 🟢 🟢 ⬛ 🟡');
    expect(t).toContain('Peak momentum: 3x');
  });
});
