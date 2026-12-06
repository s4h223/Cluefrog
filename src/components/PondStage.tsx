import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PondEngine, type EngineEvent } from '../render/pond';
import { sfx } from '../audio/sfx';
import { ROUND_MS, URGENT_SECONDS, formatMult } from '../game/constants';
import { lastRecord, type RunState } from '../game/run';
import type { Skin } from '../game/skins';
import { BuoyIcon } from './Pixel';
import { Wordmark } from './Wordmark';

interface Props {
  run: RunState;
  potential: number;
  timeLeft: number;
  skin: Skin;
  reduced: boolean;
  pbM: number | null;
  engineRef: React.MutableRefObject<PondEngine | null>;
  onStart: () => void;
}

interface Callout {
  id: number;
  text: string;
  sub?: string;
  tone: 'gold' | 'lime' | 'danger' | 'ink';
}

export function PondStage({ run, potential, timeLeft, skin, reduced, pbM, engineRef, onStart }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [callout, setCallout] = useState<Callout | null>(null);
  const [multBump, setMultBump] = useState(0);
  const [landedCount, setLandedCount] = useState(0);
  const calloutId = useRef(1);
  const runRef = useRef(run);
  runRef.current = run;

  // engine lifecycle
  useLayoutEffect(() => {
    const canvas = canvasRef.current!;
    const eng = new PondEngine(canvas);
    engineRef.current = eng;
    const ro = new ResizeObserver(() => {
      const r = wrapRef.current!.getBoundingClientRect();
      eng.resize(r.width, r.height);
    });
    ro.observe(wrapRef.current!);
    const r = wrapRef.current!.getBoundingClientRect();
    eng.resize(r.width, r.height);
    return () => {
      ro.disconnect();
      eng.destroy();
      engineRef.current = null;
    };
  }, [engineRef]);

  // engine events → sound + callouts
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const show = (c: Omit<Callout, 'id'>) => {
      const id = calloutId.current++;
      setCallout({ ...c, id });
      setTimeout(() => setCallout((cur) => (cur?.id === id ? null : cur)), 1700);
    };
    eng.onEvent = (e: EngineEvent) => {
      const r = runRef.current;
      const rec = lastRecord(r);
      switch (e.type) {
        case 'launch':
          sfx.jump(e.power);
          break;
        case 'land':
          setLandedCount(r.records.length);
          sfx.land(e.mult);
          if (e.perfect) {
            sfx.perfect();
            show({ text: 'PERFECT LEAP!', sub: rec ? `+${rec.distance}M` : undefined, tone: 'gold' });
          } else {
            show({ text: rec ? `+${rec.distance}M` : 'NICE!', sub: e.mult > 1 ? `${formatMult(e.mult)} MOMENTUM` : undefined, tone: 'lime' });
          }
          if (r.streak >= 2) {
            sfx.multiplier(1 + r.streak * 0.5);
            setMultBump((b) => b + 1);
          }
          break;
        case 'splash':
          sfx.splash();
          show({ text: rec?.timedOut ? "TIME'S UP!" : 'SPLASH!', sub: rec?.timedOut ? 'TOO SLOW' : 'WRONG ANSWER', tone: 'danger' });
          break;
        case 'buoy':
          sfx.buoy();
          break;
        case 'climb':
          sfx.revive();
          show({ text: 'BACK ON THE PAD', sub: 'MOMENTUM RESET TO 1X', tone: 'ink' });
          break;
      }
    };
  }, [engineRef]);

  // scene sync
  const rec = lastRecord(run);
  const inWater = !!rec && !rec.correct && !rec.revived && (run.phase === 'summary' || run.phase === 'over');
  const pads = [0, ...run.records.filter((r) => r.correct).map((r) => r.toM)];
  const urgency = run.phase === 'playing' && timeLeft <= URGENT_SECONDS * 1000 && timeLeft < ROUND_MS ? 1 - timeLeft / (URGENT_SECONDS * 1000) : 0;
  const leapingRec = run.phase === 'leaping' && rec && landedCount < run.records.length ? rec : undefined;
  const shownDistance = leapingRec ? leapingRec.fromM : run.distance;
  const mult = leapingRec ? leapingRec.multiplier : 1 + run.streak * 0.5;
  useEffect(() => {
    engineRef.current?.setScene({
      pads,
      frogM: inWater && rec ? rec.toM : run.distance,
      inWater,
      target:
        run.phase === 'playing'
          ? { m: run.distance + potential, perfect: run.cluesRevealed === 1, label: `+${potential}M` }
          : null,
      urgency,
      momentum: mult,
      skin,
      pbM,
      reduced,
      idleTitle: run.phase === 'ready',
    });
  });

  const showTitle = run.phase === 'ready';
  const roundLabel = `${Math.min(run.round + 1, 6)}/6`;
  const multTone = mult >= 3 ? 'text-gold' : mult >= 2 ? 'text-frog' : 'text-ink';

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden bg-night select-none">
      <canvas ref={canvasRef} className="pixelated absolute left-0 top-0" aria-label="The pond: your frog and its journey" role="img" />

      {/* HUD */}
      {!showTitle && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 sm:p-3">
          <div className="flex gap-1.5 sm:gap-2">
            <HudChip label="ROUND" value={roundLabel} />
            <HudChip label="DISTANCE" value={`${shownDistance}M`} tone="text-gold" />
          </div>
          <div className="flex gap-1.5 sm:gap-2">
            <HudChip
              key={multBump}
              label="MOMENTUM"
              value={formatMult(mult).toUpperCase()}
              tone={multTone}
              className={multBump ? 'bump' : ''}
              glow={mult >= 2}
            />
            <div className="px-corners flex items-center gap-1.5 bg-night/85 px-2 py-1.5 shadow-[inset_0_0_0_2px_#1E2C38]" title={run.revivesLeft ? '1 revive left' : 'Revive used'}>
              <BuoyIcon used={run.revivesLeft === 0} size={2} />
              <span className="font-pixel hidden text-[10px] leading-none text-muted sm:inline">{run.revivesLeft ? 'x1' : 'x0'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Title card */}
      {showTitle && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 pb-10 text-center">
          <div className="pop">
            <Wordmark size={typeof window !== 'undefined' && window.innerWidth < 480 ? 4 : 7} />
          </div>
          <p className="font-pixel text-[11px] tracking-[0.18em] text-muted sm:text-sm">THINK SMART. LEAP FAR. DON&apos;T FALL.</p>
          <button className="btn btn-primary px-corners mt-2 text-sm sm:text-base" onClick={onStart}>
            {run.mode === 'daily' ? `START PUZZLE #${String(run.puzzleNumber).padStart(3, '0')}` : 'START PRACTICE'}
          </button>
        </div>
      )}

      {/* Callout */}
      {callout && (
        <div key={callout.id} className="pointer-events-none absolute inset-x-0 top-[22%] flex flex-col items-center float-up">
          <div
            className={`font-pixel text-2xl sm:text-4xl ${
              callout.tone === 'gold' ? 'text-gold' : callout.tone === 'danger' ? 'text-danger' : callout.tone === 'lime' ? 'text-frog' : 'text-ink'
            }`}
            style={{ textShadow: '3px 3px 0 #0B1018' }}
          >
            {callout.text}
          </div>
          {callout.sub && (
            <div className="font-pixel mt-1 text-xs text-ink sm:text-sm" style={{ textShadow: '2px 2px 0 #0B1018' }}>
              {callout.sub}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function HudChip({ label, value, tone = 'text-ink', className = '', glow = false }: { label: string; value: string; tone?: string; className?: string; glow?: boolean }) {
  return (
    <div
      className={`px-corners flex flex-col bg-night/85 px-2 py-1 sm:px-3 sm:py-1.5 ${className}`}
      style={{ boxShadow: `inset 0 0 0 2px ${glow ? '#2F4A22' : '#1E2C38'}` }}
    >
      <span className="font-pixel text-[8px] leading-tight tracking-widest text-muted sm:text-[10px]">{label}</span>
      <span className={`font-pixel text-sm leading-tight sm:text-xl ${tone}`}>{value}</span>
    </div>
  );
}
