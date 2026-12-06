import { useEffect, useRef, useState } from 'react';
import { BASE_DISTANCE, CLUES_PER_ROUND, MAX_DAILY_DISTANCE, ROUND_SECONDS, formatMult, multiplierForStreak } from '../game/constants';
import { RIDDLES_BY_ID } from '../game/puzzles/library';
import { currentRiddle, isFinalRound, lastRecord, summaryAction } from '../game/run';
import { formatCountdown, msUntilLocalMidnight } from '../game/time';
import { sfx } from '../audio/sfx';
import type { Game } from '../hooks/useGame';
import { BuoyIcon, Icon } from './Pixel';

const pad3 = (n: number) => String(n).padStart(3, '0');
const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ───────────────────────────── Live riddle ─────────────────────────────

export function RiddlePanel({ game }: { game: Game }) {
  const { run, secsLeft, timeLeft, urgent, potential, nextCost, animating, actions } = game;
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

  const mult = multiplierForStreak(game.shownStreak);
  const base = BASE_DISTANCE[run.cluesRevealed - 1];
  const frac = Math.max(0, Math.min(1, timeLeft / (ROUND_SECONDS * 1000)));
  const segs = 20;
  const lit = Math.ceil(frac * segs);

  return (
    <div className="flex h-full flex-col gap-3 md:grid md:grid-cols-[1fr_320px] md:gap-6">
      {/* Clues */}
      <section className="flex min-h-0 flex-1 flex-col" aria-label="Clues">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-pixel text-[11px] tracking-widest text-muted sm:text-xs">
            RIDDLE <span className="text-ink">{run.round + 1}</span>/6
            {run.mode === 'practice' && <span className="ml-2 text-gold">PRACTICE</span>}
          </h2>
          <CluePips revealed={run.cluesRevealed} />
        </div>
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
          {run.cluesRevealed < CLUES_PER_ROUND && (
            <li className="flex items-center gap-3 opacity-40">
              <span className="px-corners grid h-6 w-6 shrink-0 place-items-center bg-line text-muted">
                <Icon name="lock" size={2} />
              </span>
              <span className="font-pixel text-[10px] tracking-widest text-muted">
                {CLUES_PER_ROUND - run.cluesRevealed} MORE CLUE{CLUES_PER_ROUND - run.cluesRevealed > 1 ? 'S' : ''} · EACH SHORTENS YOUR LEAP
              </span>
            </li>
          )}
        </ol>
      </section>

      {/* Controls */}
      <section className="flex shrink-0 flex-col gap-2 md:gap-2.5" aria-label="Your leap">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] tracking-widest text-muted">TIME</div>
            <div
              className={`font-pixel text-3xl leading-none tabular-nums sm:text-4xl ${urgent ? 'text-danger' : 'text-ink'} ${urgent && secsLeft <= 3 ? 'blink' : ''}`}
              role="timer"
              aria-label={`${secsLeft} seconds left`}
            >
              {fmtClock(notStarted ? ROUND_SECONDS : Math.max(0, secsLeft))}
            </div>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] tracking-widest text-muted">LEAP</div>
            <div className="font-pixel text-[11px] leading-tight text-muted">
              {base}M × <span className={mult >= 2 ? 'text-frog' : ''}>{formatMult(mult).toUpperCase()}</span>
            </div>
            <div className={`font-pixel text-2xl leading-none sm:text-3xl ${run.cluesRevealed === 1 ? 'text-gold' : 'text-frog'}`}>
              {potential}M
            </div>
          </div>
        </div>
        <div className="flex gap-[2px]" aria-hidden>
          {Array.from({ length: segs }, (_, i) => (
            <div
              key={i}
              className="h-2 flex-1"
              style={{
                background: i < lit ? (urgent ? '#E05D5D' : i < 4 ? '#B8902F' : '#94D653') : '#1A2530',
              }}
            />
          ))}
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
        <div className="grid grid-cols-[1fr_1.3fr] gap-2">
          <button
            className="btn btn-ghost px-corners text-[11px] sm:text-xs"
            onClick={actions.reveal}
            disabled={locked || run.cluesRevealed >= CLUES_PER_ROUND}
            title="Reveal the next clue (shortens your leap)"
          >
            {run.cluesRevealed >= CLUES_PER_ROUND ? (
              'NO CLUES LEFT'
            ) : (
              <span className="flex flex-col items-center gap-1">
                <span>REVEAL CLUE</span>
                <span className="text-[10px] text-danger">−{nextCost}M</span>
              </span>
            )}
          </button>
          <button className={`btn ${run.cluesRevealed === 1 ? 'btn-gold' : 'btn-primary'} px-corners text-xs sm:text-sm`} onClick={submit} disabled={locked}>
            <span className="flex flex-col items-center gap-1">
              <span>TAKE THE LEAP</span>
              <span className="text-[10px] opacity-70">ENTER ↵</span>
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}

function CluePips({ revealed }: { revealed: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${revealed} of 5 clues used`}>
      {BASE_DISTANCE.map((d, i) => {
        const used = i < revealed;
        const current = i === revealed - 1;
        return (
          <div
            key={d}
            className={`font-pixel px-corners grid h-6 w-8 place-items-center text-[10px] sm:w-9 ${
              current ? (i === 0 ? 'bg-gold text-night' : 'bg-frog text-night') : used ? 'bg-water text-muted' : 'bg-line text-dim'
            }`}
            title={`${i + 1} clue${i ? 's' : ''}: ${d}m base`}
          >
            {d}M
          </div>
        );
      })}
    </div>
  );
}

// ───────────────────────────── Between rounds ─────────────────────────────

export function SummaryPanel({ game }: { game: Game }) {
  const { run, actions, animating } = game;
  const rec = lastRecord(run)!;
  const riddle = RIDDLES_BY_ID[rec.riddleId];
  const act = summaryAction(run);
  const perfect = rec.correct && rec.cluesUsed === 1;
  const [showClues, setShowClues] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!animating) btnRef.current?.focus({ preventScroll: true });
  }, [animating]);

  const verdict = rec.correct
    ? perfect
      ? { title: 'PERFECT LEAP', tone: 'text-gold' }
      : { title: 'NICE LEAP', tone: 'text-frog' }
    : rec.timedOut
      ? { title: "TIME'S UP — SPLASH", tone: 'text-danger' }
      : { title: 'SPLASH!', tone: 'text-danger' };

  return (
    <div className={`flex h-full flex-col gap-3 md:grid md:grid-cols-[1fr_320px] md:gap-6 ${animating ? 'opacity-0' : 'fade-in'}`}>
      <section className="scroll-px min-h-0 flex-1 overflow-y-auto pr-1">
        <div className={`font-pixel text-xs tracking-widest ${verdict.tone}`}>
          {verdict.title} {rec.correct && <span className="text-ink">+{rec.distance}M</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="font-pixel text-2xl text-ink sm:text-3xl">{riddle.answer.toUpperCase()}</h2>
          {!rec.correct && !rec.timedOut && (
            <span className="text-sm text-muted">
              You said: <span className="text-danger line-through">{rec.guess}</span>
            </span>
          )}
          {rec.correct && rec.guess && rec.guess.trim().toLowerCase() !== riddle.answer.toLowerCase() && (
            <span className="text-sm text-muted">You said: {rec.guess}</span>
          )}
        </div>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/90 sm:text-[15px]">{riddle.explanation}</p>
        <button className="font-pixel mt-2 text-[10px] tracking-widest text-muted hover:text-ink" onClick={() => setShowClues((s) => !s)} aria-expanded={showClues}>
          {showClues ? '▾ HIDE ALL CLUES' : '▸ SHOW ALL FIVE CLUES'}
        </button>
        {showClues && (
          <ol className="mt-2 space-y-1">
            {riddle.clues.map((c, i) => (
              <li key={i} className={`flex gap-2 text-[13px] leading-snug ${i < rec.cluesUsed ? 'text-ink' : 'text-muted'}`}>
                <span className="font-pixel text-[10px] text-muted">{i + 1}</span> {c}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="flex shrink-0 flex-col justify-between gap-3">
        <div className="hidden grid-cols-3 gap-2 md:grid">
          <MiniStat label="CLUES" value={`${rec.cluesUsed}/5`} />
          <MiniStat label="TIME" value={`${Math.round(rec.timeMs / 1000)}S`} />
          <MiniStat label="GAINED" value={`${rec.distance}M`} tone={rec.correct ? (perfect ? 'text-gold' : 'text-frog') : 'text-danger'} />
        </div>
        {act === 'next' && (
          <button ref={btnRef} className="btn btn-primary px-corners w-full text-sm" onClick={actions.advance}>
            NEXT RIDDLE <Icon name="arrow" size={2} />
          </button>
        )}
        {act === 'revive' && (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] leading-snug text-muted">
              You fell in. Grab your one daily buoy to keep your <span className="text-ink">{run.distance}m</span> and carry on — momentum resets to 1x.
            </p>
            <button ref={btnRef} className="btn btn-danger px-corners w-full text-sm" onClick={actions.revive}>
              <BuoyIcon size={2} /> GRAB THE BUOY
            </button>
            <button className="font-pixel text-[10px] tracking-widest text-muted hover:text-ink" onClick={actions.giveUp}>
              OR END RUN AT {run.distance}M
            </button>
          </div>
        )}
        {act === 'results' && (
          <div className="flex flex-col gap-2">
            {!rec.correct && !isFinalRound(run) && <p className="text-[13px] text-muted">No buoy left — the pond wins this time.</p>}
            <button ref={btnRef} className="btn btn-gold px-corners w-full text-sm" onClick={actions.advance}>
              SEE RESULTS <Icon name="arrow" size={2} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function MiniStat({ label, value, tone = 'text-ink' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="px-corners bg-night px-2 py-2 text-center shadow-[inset_0_0_0_2px_#1E2C38]">
      <div className="font-pixel text-[9px] tracking-widest text-muted">{label}</div>
      <div className={`font-pixel text-lg leading-tight ${tone}`}>{value}</div>
    </div>
  );
}

// ───────────────────────────── Before / after ─────────────────────────────

export function ReadyPanel({ game, onHelp }: { game: Game; onHelp: () => void }) {
  const { run, stats, actions } = game;
  const rules = [
    { k: '6', t: 'riddles, one leap each. 60 seconds per riddle.' },
    { k: '10M', t: 'for a first-clue answer. Every extra clue shortens the leap.' },
    { k: '+0.5X', t: 'momentum for each correct answer in a row. Max 135m a day.' },
    { k: 'BUOY', t: "one revive a day. Fall twice and today's run is over." },
  ];
  return (
    <div className="grid h-full gap-4 md:grid-cols-[1fr_320px] md:gap-6">
      <section>
        <h2 className="font-pixel text-xs tracking-widest text-muted">
          {run.mode === 'daily' ? `TODAY'S POND · PUZZLE #${pad3(run.puzzleNumber)}` : 'PRACTICE POND · UNLIMITED'}
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {rules.map((r) => (
            <li key={r.k} className="flex items-start gap-3">
              <span className="font-pixel px-corners min-w-14 shrink-0 bg-water px-2 py-1 text-center text-[11px] text-frog">{r.k}</span>
              <span className="text-[13px] leading-snug text-ink/90 sm:text-sm">{r.t}</span>
            </li>
          ))}
        </ul>
        {run.mode === 'practice' && (
          <p className="mt-3 text-[13px] text-muted">Practice runs never touch your stats, streak or achievements, and never include today's daily riddles.</p>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <button className="btn btn-primary px-corners w-full text-sm" onClick={actions.start}>
          {run.mode === 'daily' ? 'START TODAY’S RUN' : 'START PRACTICE RUN'}
        </button>
        <button className="btn btn-ghost px-corners w-full text-xs" onClick={onHelp}>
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
          {run.mode === 'daily' ? `PUZZLE #${pad3(run.puzzleNumber)} · ${run.sunk ? 'SUNK' : 'COMPLETE'}` : 'PRACTICE RUN · DONE'}
        </h2>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-pixel text-4xl text-gold">{run.distance}M</span>
          <span className="font-pixel text-sm text-muted">/ {MAX_DAILY_DISTANCE}M</span>
        </div>
        {run.mode === 'daily' ? (
          <p className="mt-2 text-sm text-muted">
            Today's pond is crossed. Next puzzle in{' '}
            <span className="font-pixel text-ink">{formatCountdown(msUntilLocalMidnight(new Date(now)))}</span>. Keep your legs warm in practice mode.
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">Practice as much as you like — it never affects your daily stats.</p>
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
