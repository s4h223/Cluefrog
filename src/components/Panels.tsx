import { useEffect, useRef, useState } from 'react';
import { CLUES_PER_ROUND, MAX_DAILY_DISTANCE, ROUND_SECONDS } from '../game/constants';
import { RIDDLES_BY_ID } from '../game/puzzles/library';
import { currentRiddle, isFinalRound, isPerfect, lastRecord } from '../game/run';
import { formatCountdown, msUntilLocalMidnight } from '../game/time';
import { sfx } from '../audio/sfx';
import type { Game } from '../hooks/useGame';
import { Icon } from './Pixel';

const pad3 = (n: number) => String(n).padStart(3, '0');
const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ───────────────────────────── Live riddle ─────────────────────────────

export function RiddlePanel({ game }: { game: Game }) {
  const { run, secsLeft, timeLeft, urgent, potential, nextCost, animating, actions, feedback } = game;
  const riddle = currentRiddle(run);
  const [guess, setGuess] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const locked = run.phase !== 'playing' || animating;
  const notStarted = run.roundStartedAt != null && game.now < run.roundStartedAt;

  useEffect(() => {
    setGuess('');
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
    return () => clearTimeout(t);
  }, [run.round, run.mode]);

  // A rejected guess: shake the box, clear it, keep focus so they can try again.
  useEffect(() => {
    if (!feedback.n) return;
    setShakeKey((k) => k + 1);
    setGuess('');
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  }, [feedback]);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [run.cluesRevealed]);

  const submit = () => {
    if (locked) return;
    if (!guess.trim()) {
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
      return;
    }
    actions.submit(guess);
  };

  const frac = Math.max(0, Math.min(1, timeLeft / (ROUND_SECONDS * 1000)));
  const wrong = run.wrongGuesses;
  const gold = run.cluesRevealed === 1 && wrong.length === 0;

  return (
    <div className="flex h-full flex-col gap-3 md:grid md:grid-cols-[1fr_320px] md:gap-6">
      {/* Clues */}
      <section className="flex min-h-0 flex-1 flex-col" aria-label="Clues">
        <h2 className="font-pixel mb-2 text-[11px] tracking-widest text-muted sm:text-xs">
          RIDDLE <span className="text-ink">{run.round + 1}</span>/6 · CLUE <span className="text-ink">{run.cluesRevealed}</span>/5
          {run.mode === 'practice' && <span className="ml-2 text-gold">PRACTICE</span>}
        </h2>
        <ol ref={listRef} className="scroll-px min-h-0 flex-1 space-y-2 overflow-y-auto pr-1" aria-live="polite">
          {riddle.clues.slice(0, run.cluesRevealed).map((c, i) => {
            const latest = i === run.cluesRevealed - 1;
            return (
              <li key={`${riddle.id}-${i}`} className={`clue-in flex gap-3 ${latest ? '' : 'opacity-60'}`}>
                <span
                  className={`font-pixel mt-0.5 grid h-6 w-6 shrink-0 place-items-center text-[11px] ${
                    latest ? 'bg-frog text-night' : 'bg-water text-ink'
                  } px-corners`}
                >
                  {i + 1}
                </span>
                <p className={`text-[15px] leading-snug sm:text-[17px] ${latest ? 'text-ink' : 'text-ink/90'}`}>{c}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Controls */}
      <section className="flex shrink-0 flex-col gap-2 md:gap-2.5" aria-label="Your answer">
        <div className="flex items-end justify-between gap-3">
          <div
            className={`font-pixel text-3xl leading-none tabular-nums sm:text-4xl ${urgent ? 'text-danger' : 'text-ink'} ${urgent && secsLeft <= 3 ? 'blink' : ''}`}
            role="timer"
            aria-label={`${secsLeft} seconds left`}
          >
            {fmtClock(notStarted ? ROUND_SECONDS : Math.max(0, secsLeft))}
          </div>
          <div className="text-right" aria-live="polite">
            <span className="font-pixel text-[10px] tracking-widest text-muted">LEAP </span>
            <span className={`font-pixel text-2xl leading-none sm:text-3xl ${gold ? 'text-gold' : 'text-frog'}`}>{potential}M</span>
          </div>
        </div>
        <div className="h-2 bg-[#1A2530]" aria-hidden>
          <div className="h-full" style={{ width: `${frac * 100}%`, background: urgent ? '#E05D5D' : '#94D653' }} />
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label className="sr-only" htmlFor="answer">
            Your answer
          </label>
          <input
            key={shakeKey}
            ref={inputRef}
            id="answer"
            className={`px-input min-w-0 flex-1 text-base ${urgent ? 'urgent' : ''} ${shakeKey ? 'shake-x' : ''}`}
            placeholder="Type your answer…"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            value={guess}
            disabled={locked}
            onChange={(e) => {
              setGuess(e.target.value);
              sfx.type();
            }}
          />
        </form>
        {wrong.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5" aria-live="polite">
            {wrong.map((w, i) => (
              <span key={i} className="px-corners bg-[#3A1C1F] px-1.5 py-0.5 text-[12px] text-danger line-through">
                {w}
              </span>
            ))}
            {feedback.kind === 'repeat' && feedback.n > 0 && <span className="text-[12px] text-muted">already tried</span>}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            className="btn btn-ghost px-corners text-[11px] sm:text-xs"
            onClick={actions.reveal}
            disabled={locked || run.cluesRevealed >= CLUES_PER_ROUND}
          >
            {run.cluesRevealed >= CLUES_PER_ROUND ? 'NO MORE CLUES' : nextCost > 0 ? `NEW CLUE −${nextCost}M` : 'NEW CLUE'}
          </button>
          <button className={`btn ${gold ? 'btn-gold' : 'btn-primary'} px-corners text-xs sm:text-sm`} onClick={submit} disabled={locked}>
            GUESS
          </button>
        </div>
      </section>
    </div>
  );
}

// ───────────────────────────── Between rounds ─────────────────────────────

export function SummaryPanel({ game }: { game: Game }) {
  const { run, actions, animating } = game;
  const rec = lastRecord(run)!;
  const riddle = RIDDLES_BY_ID[rec.riddleId];
  const perfect = isPerfect(rec);
  const final = isFinalRound(run);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!animating) btnRef.current?.focus({ preventScroll: true });
  }, [animating]);

  const verdict = rec.correct
    ? { title: perfect ? `PERFECT! +${rec.distance}M` : `+${rec.distance}M`, tone: perfect ? 'text-gold' : 'text-frog' }
    : { title: "TIME'S UP · NO LEAP", tone: 'text-danger' };

  return (
    <div className={`flex h-full flex-col gap-3 md:grid md:grid-cols-[1fr_320px] md:gap-6 ${animating ? 'opacity-0' : 'fade-in'}`}>
      <section className="scroll-px min-h-0 flex-1 overflow-y-auto pr-1">
        <div className={`font-pixel text-xs tracking-widest ${verdict.tone}`}>{verdict.title}</div>
        <h2 className="font-pixel mt-1 text-2xl text-ink sm:text-3xl">{riddle.answer.toUpperCase()}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/90 sm:text-[15px]">{riddle.explanation}</p>
      </section>
      <section className="flex shrink-0 flex-col justify-end">
        <button ref={btnRef} className={`btn ${final ? 'btn-gold' : 'btn-primary'} px-corners w-full text-sm`} onClick={actions.advance}>
          {final ? 'SEE RESULTS' : 'NEXT RIDDLE'} <Icon name="arrow" size={2} />
        </button>
      </section>
    </div>
  );
}

// ───────────────────────────── Before / after ─────────────────────────────

export function ReadyPanel({ game, onHelp }: { game: Game; onHelp: () => void }) {
  const { run, stats, actions } = game;
  return (
    <div className="grid h-full gap-4 md:grid-cols-[1fr_320px] md:gap-6">
      <section>
        <h2 className="font-pixel text-xs tracking-widest text-muted">
          {run.mode === 'daily' ? `PUZZLE #${pad3(run.puzzleNumber)}` : 'PRACTICE'}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/90">
          Six riddles. Solve each one to leap — the fewer clues and wrong guesses, the farther you go.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <button className="btn btn-primary px-corners w-full text-sm" onClick={actions.start}>
          START
        </button>
        <button className="font-pixel text-[10px] tracking-widest text-muted hover:text-ink" onClick={onHelp}>
          HOW TO PLAY
        </button>
        {run.mode === 'daily' && stats.played > 0 && (
          <p className="font-pixel text-center text-[10px] tracking-widest text-muted">
            STREAK {stats.currentStreak} · BEST {stats.best}M
          </p>
        )}
      </section>
    </div>
  );
}

export function OverPanel({ game, onResults }: { game: Game; onResults: () => void }) {
  const { run, actions, now } = game;
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="grid h-full gap-4 md:grid-cols-[1fr_320px] md:gap-6">
      <section>
        <h2 className="font-pixel text-xs tracking-widest text-muted">
          {run.mode === 'daily' ? `PUZZLE #${pad3(run.puzzleNumber)} · DONE` : 'PRACTICE · DONE'}
        </h2>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-pixel text-4xl text-gold">{run.distance}M</span>
          <span className="font-pixel text-sm text-muted">/ {MAX_DAILY_DISTANCE}M</span>
        </div>
        {run.mode === 'daily' ? (
          <p className="mt-2 text-sm text-muted">
            Next puzzle in <span className="font-pixel text-ink">{formatCountdown(msUntilLocalMidnight(new Date(now)))}</span>.
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">Practice never affects your daily stats.</p>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <button className="btn btn-gold px-corners w-full text-sm" onClick={onResults}>
          VIEW RESULTS
        </button>
        <button className="btn btn-ghost px-corners w-full text-xs" onClick={actions.newPractice}>
          <Icon name="practice" size={2} /> {run.mode === 'daily' ? 'PRACTICE MODE' : 'NEW PRACTICE RUN'}
        </button>
      </section>
    </div>
  );
}
