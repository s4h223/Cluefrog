import { useEffect, useRef, useState } from 'react';
import { MAX_DAILY_DISTANCE, formatMult } from '../game/constants';
import { ACHIEVEMENTS_BY_ID } from '../game/achievements';
import { runSummary, runTiles } from '../game/run';
import { SKINS } from '../game/skins';
import { shareText } from '../game/share';
import { formatCountdown, formatDateKey, formatDuration, msUntilLocalMidnight } from '../game/time';
import type { Game } from '../hooks/useGame';
import { JourneyReplay } from '../render/journey';
import { scorecardBlob } from '../render/scorecard';
import { getSkin } from '../game/skins';
import { AchievementBadge, Modal } from './Chrome';
import { Icon } from './Pixel';

const pad3 = (n: number) => String(n).padStart(3, '0');

const TILE_STYLE = {
  perfect: { bg: '#F4CC62', fg: '#3A2608', label: 'Perfect leap (1 clue)' },
  solved: { bg: '#94D653', fg: '#13261A', label: 'Solved' },
  fell: { bg: '#5FA8C8', fg: '#0B1018', label: 'Fell in' },
  unplayed: { bg: '#1E2832', fg: '#4A5A4E', label: 'Not reached' },
} as const;

export function ResultsScreen({ game, reduced, onClose }: { game: Game; reduced: boolean; onClose: () => void }) {
  const { run, stats, profile, newUnlocks, pushToast, actions } = game;
  const s = runSummary(run);
  const tiles = runTiles(run);
  const skin = getSkin(profile.skin);
  const practice = run.mode === 'practice';
  const [shown, setShown] = useState(reduced ? s.distance : 0);
  const [now, setNow] = useState(() => Date.now());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState(false);
  const prevBest = Object.values(game.history)
    .filter((h) => h.puzzle !== run.puzzleNumber)
    .reduce((m, h) => Math.max(m, h.distance), 0);
  const isPB = !practice && s.distance > prevBest && Object.keys(game.history).length > 1;

  // count-up
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();
    const dur = 1100;
    const step = (t: number) => {
      const u = Math.min(1, (t - t0) / dur);
      setShown(Math.round(s.distance * (1 - Math.pow(1 - u, 3))));
      if (u < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [s.distance, reduced]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const rep = new JourneyReplay(c, run.records, skin, run.sunk, reduced);
    return () => rep.destroy();
  }, [run.records, run.sunk, skin, reduced]);

  const text = shareText({
    puzzle: run.puzzleNumber,
    distance: s.distance,
    tiles,
    peak: s.peak,
    perfect: s.perfect,
    practice,
    url: typeof location !== 'undefined' && location.protocol.startsWith('http') ? `${location.origin}${location.pathname}` : undefined,
  });

  const share = async () => {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    const touch = matchMedia('(pointer: coarse)').matches;
    if (touch && nav.share) {
      try {
        await nav.share({ text });
        return;
      } catch {
        /* fall back to clipboard */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      pushToast({ kind: 'info', title: 'COPIED TO CLIPBOARD', body: 'Paste it anywhere. No spoilers inside.' });
    } catch {
      pushToast({ kind: 'warn', title: 'COPY FAILED', body: 'Select the text below and copy it manually.' });
    }
  };

  const downloadCard = async () => {
    setBusy(true);
    try {
      const blob = await scorecardBlob({
        puzzle: run.puzzleNumber,
        practice,
        dateKey: run.dateKey,
        distance: s.distance,
        tiles,
        peak: s.peak,
        perfect: s.perfect,
        solved: s.solved,
        timeMs: s.timeMs,
        streak: stats.currentStreak,
        sunk: run.sunk,
        records: run.records,
        skin,
      });
      if (!blob) throw new Error('render failed');
      const name = practice ? 'cluefrog-practice.png' : `cluefrog-${pad3(run.puzzleNumber)}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (matchMedia('(pointer: coarse)').matches && nav.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: practice ? 'Cluefrog practice' : `Cluefrog #${pad3(run.puzzleNumber)}` });
          return;
        } catch {
          /* fall through to download */
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      pushToast({ kind: 'warn', title: 'SCORECARD FAILED', body: 'Your browser blocked the image download.' });
    } finally {
      setBusy(false);
    }
  };

  const title = practice ? 'PRACTICE COMPLETE' : run.sunk ? `#${pad3(run.puzzleNumber)} · SUNK` : `#${pad3(run.puzzleNumber)} · CROSSED`;

  return (
    <Modal title={title} onClose={onClose} wide tone="gold">
      <div className="space-y-4">
        {/* headline */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] tracking-widest text-muted">{practice ? 'PRACTICE DISTANCE' : `TOTAL DISTANCE · ${formatDateKey(run.dateKey)}`}</div>
            <div className="flex items-baseline gap-2">
              <span className="font-pixel text-5xl leading-none text-gold sm:text-6xl" style={{ textShadow: '3px 3px 0 #5A4416' }}>
                {shown}M
              </span>
              <span className="font-pixel text-sm text-muted">/ {MAX_DAILY_DISTANCE}M</span>
            </div>
          </div>
          {isPB && <span className="font-pixel pop px-corners bg-gold px-2 py-1 text-[11px] text-night">NEW PERSONAL BEST!</span>}
        </div>

        {/* tiles */}
        <div className="flex gap-1.5" aria-label="Round results">
          {tiles.map((t, i) => (
            <div
              key={i}
              className="pop px-corners grid h-10 flex-1 place-items-center"
              style={{ background: TILE_STYLE[t].bg, color: TILE_STYLE[t].fg, animationDelay: `${i * 90}ms` }}
              title={`Riddle ${i + 1}: ${TILE_STYLE[t].label}`}
            >
              <span className="font-pixel text-xs">{t === 'fell' ? 'SPLASH' : t === 'unplayed' ? '—' : run.records[i]?.distance + 'M'}</span>
            </div>
          ))}
        </div>

        {/* replay */}
        <div className="px-corners overflow-hidden bg-night shadow-[inset_0_0_0_2px_#1E2C38]">
          <canvas ref={canvasRef} width={300} height={50} className="pixelated block h-auto w-full" aria-label="Replay of your journey across the pond" />
        </div>

        {/* stats */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          <Stat label="SOLVED" value={`${s.solved}/6`} />
          <Stat label="PERFECT LEAPS" value={`${s.perfect}/6`} tone={s.perfect ? 'text-gold' : undefined} />
          <Stat label="PEAK MOMENTUM" value={s.peak ? formatMult(s.peak).toUpperCase() : '—'} tone={s.peak >= 3 ? 'text-gold' : 'text-frog'} />
          <Stat label="REVIVES USED" value={`${s.revivesUsed}/1`} />
          <Stat label="TIME" value={formatDuration(s.timeMs)} />
          {!practice && <Stat label="PERSONAL BEST" value={`${stats.best}M`} tone="text-gold" />}
          {!practice && <Stat label="STREAK" value={`${stats.currentStreak}`} />}
          {!practice && <Stat label="NEXT PUZZLE" value={formatCountdown(msUntilLocalMidnight(new Date(now)))} small />}
        </div>

        {/* unlocks */}
        {!practice && newUnlocks.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-pixel text-[11px] tracking-widest text-gold">UNLOCKED TODAY</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {newUnlocks.map((id) => {
                const a = ACHIEVEMENTS_BY_ID[id];
                const sk = SKINS.find((x) => x.unlock === id);
                return (
                  <li key={id} className="pop px-corners flex items-center gap-3 bg-night p-2 shadow-[inset_0_0_0_2px_#B8902F]">
                    <AchievementBadge id={id} earned size={3} />
                    <div>
                      <div className="font-pixel text-[11px] text-gold">{a.name.toUpperCase()}</div>
                      <div className="text-[12px] text-muted">{sk ? `New skin: ${sk.name}` : a.description}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* share */}
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <pre className="px-corners whitespace-pre-wrap bg-night p-3 text-[13px] leading-snug text-ink/90 shadow-[inset_0_0_0_2px_#1E2C38]" aria-label="Share text">
            {text}
          </pre>
          <div className="flex flex-col gap-2 sm:w-48">
            <button className="btn btn-primary px-corners text-sm" onClick={share}>
              <Icon name="share" size={2} /> SHARE
            </button>
            <button className="btn btn-ghost px-corners text-xs" onClick={downloadCard} disabled={busy}>
              <Icon name="download" size={2} /> {busy ? 'DRAWING…' : 'SCORECARD'}
            </button>
            <button className="btn btn-ghost px-corners text-xs" onClick={() => { onClose(); actions.newPractice(); }}>
              <Icon name="practice" size={2} /> {practice ? 'NEW RUN' : 'PRACTICE'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Stat({ label, value, tone = 'text-ink', small = false }: { label: string; value: string; tone?: string; small?: boolean }) {
  return (
    <div className="px-corners bg-night px-2 py-2 text-center shadow-[inset_0_0_0_2px_#1E2C38]">
      <div className={`font-pixel leading-tight ${small ? 'text-sm' : 'text-lg'} ${tone}`}>{value}</div>
      <div className="font-pixel text-[8px] tracking-widest text-muted">{label}</div>
    </div>
  );
}
